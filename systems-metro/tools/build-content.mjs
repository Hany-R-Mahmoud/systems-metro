// Checks /content/ against contract section 3 and copies what the game needs into game/content/.
// Usage: node build-content.mjs [--content <dir>] [--out <dir>] [--check] [--strict]
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const TEMPLATES = ['order', 'trace', 'place', 'connect', 'sort', 'mark', 'dial', 'build'];
const PIECES = ['client', 'dns', 'cdn', 'balancer', 'gateway', 'service', 'cache', 'database', 'replica', 'queue',
  'worker', 'store', 'search', 'lock', 'clock', 'monitor', 'zone'];
const MODEL_SOURCE = 'systems-metro-model';
const OUTPUTS = ['index.json', 'knowledge', 'lines', 'families'];

const { values: args } = parseArgs({
  options: { content: { type: 'string' }, out: { type: 'string' }, check: { type: 'boolean' }, strict: { type: 'boolean' } },
});
const contentDir = resolve(args.content ?? join(ROOT, 'content'));
const outDir = resolve(args.out ?? join(ROOT, 'systems-metro/game/content'));

const problems = [];
const copies = new Map(); // path inside the output -> bytes
const problem = (file, text) => problems.push(`${file}: ${text}`);
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);

function entries(rel) {
  const dir = join(contentDir, rel);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).filter((e) => !e.name.startsWith('.'))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}
const files = (rel) => entries(rel).filter((e) => e.isFile()).map((e) => e.name);
const folders = (rel) => entries(rel).filter((e) => e.isDirectory()).map((e) => e.name);

function parse(rel, bytes, right = isObject) {
  try {
    const value = JSON.parse(bytes.toString('utf8'));
    if (right(value)) return value;
    problem(rel, right === isObject ? 'must hold a JSON object' : 'must hold a JSON list');
  } catch (error) {
    problem(rel, `not valid JSON (${error.message})`);
  }
}

// Reads one content file, keeps its bytes for copying and returns the parsed object.
function readJson(rel) {
  if (!existsSync(join(contentDir, rel))) return problem(rel, 'missing');
  const bytes = readFileSync(join(contentDir, rel));
  copies.set(rel, bytes);
  return parse(rel, bytes);
}

const curriculum = JSON.parse(readFileSync(join(ROOT, 'data/curriculum.json'), 'utf8'));
// lines/<line>/added.json: stations after the curriculum's last one, [{ "id", "title", "play", "goal" }] (amendment 12).
for (const line of curriculum.lines) {
  const rel = `lines/${line.id}/added.json`;
  if (!existsSync(join(contentDir, rel))) continue;
  const added = parse(rel, readFileSync(join(contentDir, rel)), Array.isArray);
  for (const station of added ?? []) {
    const id = `${line.id}-S${String(line.stations.length + 1).padStart(2, '0')}`;
    if (station?.id !== id) problem(rel, `the next station must be "${id}", not "${station?.id}"`);
    else if (!isText(station.title) || !isText(station.goal)) problem(rel, `station "${id}" needs a title and a goal`);
    else if (!Object.hasOwn(curriculum.play, station.play)) problem(rel, `station "${id}" has play "${station.play}"`);
    else line.stations.push({ id, title: station.title, play: station.play, goal: station.goal });
  }
}
curriculum.stationCount = curriculum.lines.reduce((n, l) => n + l.stations.length, 0);
const stationInfo = new Map(curriculum.lines.flatMap((l) => l.stations.map((s) => [s.id, { station: s, line: l.id }])));
// Optional preparation, never a gate. Only link backwards in the published route.
const warmupsFile = 'warmups.json';
if (existsSync(join(contentDir, warmupsFile))) {
  const warmups = parse(warmupsFile, readFileSync(join(contentDir, warmupsFile))) ?? {};
  const earlier = new Set();
  for (const [id, { station }] of stationInfo) {
    const ids = warmups[id];
    if (!Array.isArray(ids) || !ids.every(ref => earlier.has(ref))) {
      problem(warmupsFile, `${id} needs a list of earlier stations`);
    } else station.warmups = ids;
    earlier.add(id);
  }
  for (const id of Object.keys(warmups)) if (!stationInfo.has(id)) problem(warmupsFile, `unknown station ${id}`);
}

// Rules and sources. All files are read first: a rule may use a source named in another file.
const rules = new Map();
const sources = new Map();
for (const name of files('knowledge').filter((n) => n.endsWith('.json'))) {
  const rel = `knowledge/${name}`;
  const data = readJson(rel);
  if (!data) continue;
  if (!Array.isArray(data.ruleSources) || !Array.isArray(data.rules)) problem(rel, 'needs "ruleSources" and "rules" lists');
  for (const source of list(data.ruleSources)) {
    if (!isText(source?.id)) problem(rel, 'a source has no id');
    else if (!sources.has(source.id)) sources.set(source.id, { ...source, file: rel });
  }
  for (const rule of list(data.rules)) {
    if (!isText(rule?.id)) problem(rel, 'a rule has no id');
    else if (name === 'gold.json' && rules.get(rule.id)?.rewords) continue; // the line file's wording is the one players read
    else if (rules.has(rule.id)) problem(rel, `rule ${rule.id} is already in ${rules.get(rule.id).file}`);
    else rules.set(rule.id, { ...rule, file: rel });
  }
}
for (const rule of rules.values()) {
  for (const field of ['statement', 'section', 'misconception']) {
    if (!isText(rule[field])) problem(rule.file, `rule ${rule.id} has no ${field}`);
  }
  if (!['exact', 'simplified'].includes(rule.boundary)) problem(rule.file, `rule ${rule.id} boundary must be exact or simplified`);
  const source = sources.get(rule.sourceId);
  if (!source) problem(rule.file, `rule ${rule.id} names unknown source "${rule.sourceId}"`);
  else if (source.id !== MODEL_SOURCE && !String(source.url).startsWith('https://')) {
    problem(rule.file, `rule ${rule.id} source "${source.id}" needs an https:// url`);
  }
}

function checkRules(rel, ids, where) {
  if (!Array.isArray(ids) || !ids.length) return problem(rel, `${where} needs a "rules" list`);
  for (const id of ids) if (!rules.has(id)) problem(rel, `${where} names unknown rule "${id}"`);
}

const families = {};
const caseTags = new Map(); // family -> case id -> tag
for (const name of folders('families')) {
  const dir = `families/${name}`;
  // Code and data the module may use; expected.json and oracles stay out of the game.
  for (const file of files(dir).filter((n) => /\.(m?js|json)$/.test(n) && n !== 'expected.json')) {
    copies.set(`${dir}/${file}`, readFileSync(join(contentDir, dir, file)));
  }
  if (name.startsWith('_')) continue; // shared code, not a family
  const meta = readJson(`${dir}/family.json`);
  const data = readJson(`${dir}/cases.json`);
  if (!existsSync(join(contentDir, dir, 'solve.js'))) problem(`${dir}/solve.js`, 'missing');
  if (meta) {
    const rel = `${dir}/family.json`;
    if (meta.family !== name) problem(rel, `"family" must be "${name}"`);
    if (!TEMPLATES.includes(meta.template)) problem(rel, `unknown template "${meta.template}"`);
    for (const field of ['replay', 'view']) if (meta[field] === undefined) problem(rel, `has no "${field}"`);
    checkRules(rel, meta.rules, 'family');
  }
  const tags = new Set();
  const seen = new Map();
  caseTags.set(name, seen);
  if (data) {
    const rel = `${dir}/cases.json`;
    if (data.family !== name) problem(rel, `"family" must be "${name}"`);
    if (!list(data.cases).length) problem(rel, 'needs a non-empty "cases" list');
    for (const c of list(data.cases)) {
      if (!isText(c?.id) || !isText(c?.tag)) problem(rel, 'every case needs an id and a tag');
      else {
        if (seen.has(c.id)) problem(rel, `case id "${c.id}" is used twice`);
        seen.set(c.id, c.tag);
        tags.add(c.tag);
        checkRules(rel, c.rules, `case ${c.id}`);
      }
    }
  }
  families[name] = { template: meta?.template, tags: [...tags].sort() };
}

function checkCard(rel, card) {
  if (!isObject(card)) return problem(rel, 'has no "card"');
  const points = list(card.points);
  if (points.length < 3 || points.length > 6) problem(rel, `card needs 3 to 6 points, has ${points.length}`);
  points.forEach((p, i) => {
    if (!isText(p)) problem(rel, `point ${i + 1} is empty`);
    else if (p.length > 160) problem(rel, `point ${i + 1} has ${p.length} characters, the limit is 160`);
  });
  const nodes = list(card.diagram?.nodes);
  if (!nodes.length || !Array.isArray(card.diagram?.links)) problem(rel, 'diagram needs "nodes" and "links"');
  const ids = new Set();
  for (const node of nodes) {
    if (!isText(node?.id) || !isText(node?.label)) problem(rel, 'every diagram node needs an id and a label');
    if (ids.has(node?.id)) problem(rel, `node id "${node?.id}" is used twice`);
    ids.add(node?.id);
    if (!PIECES.includes(node?.piece)) problem(rel, `unknown piece "${node?.piece}"`);
  }
  for (const link of list(card.diagram?.links)) {
    for (const end of [link?.from, link?.to]) if (!ids.has(end)) problem(rel, `link end "${end}" is not a node`);
  }
  checkRules(rel, card.rules, 'card');
}

// titles.json rewords curriculum titles and goals: { "<station id>": { "title", "goal" } }.
function mergeTitles(line) {
  const rel = `lines/${line}/titles.json`;
  const titles = parse(rel, readFileSync(join(contentDir, rel)));
  for (const [id, words] of Object.entries(titles ?? {})) {
    const info = stationInfo.get(id);
    if (info?.line !== line) problem(rel, `station "${id}" is not on line ${line}`);
    else {
      for (const field of ['title', 'goal']) {
        if (words?.[field] === undefined) continue;
        if (isText(words[field])) info.station[field] = words[field];
        else problem(rel, `station "${id}" has an empty ${field}`);
      }
    }
  }
}

const stations = {}; // station id -> its steps, so the map needs no station files
for (const line of folders('lines')) {
  for (const name of files(`lines/${line}`).filter((n) => n.endsWith('.json'))) {
    if (name === 'added.json') continue;
    if (name === 'titles.json') {
      mergeTitles(line);
      continue;
    }
    const rel = `lines/${line}/${name}`;
    const data = readJson(rel);
    if (!data) continue;
    const id = name.slice(0, -'.json'.length);
    const info = stationInfo.get(id);
    if (data.id !== id) problem(rel, `"id" must be "${id}"`);
    if (!info) problem(rel, `station "${id}" is not in the curriculum`);
    else if (info.line !== line) problem(rel, `station "${id}" belongs in lines/${info.line}/`);
    checkCard(rel, data.card);
    const steps = list(data.steps);
    if (!steps.length) problem(rel, 'needs at least one step');
    for (const step of steps) {
      const family = Object.hasOwn(families, step?.family) ? families[step.family] : null;
      if (!family) problem(rel, `step family "${step?.family}" does not exist`);
      else if (!family.tags.includes(step.tag)) problem(rel, `family "${step.family}" has no case with tag "${step.tag}"`);
      if (family && step.first !== undefined) {
        const tag = caseTags.get(step.family).get(step.first);
        if (tag === undefined) problem(rel, `family "${step.family}" has no case "${step.first}"`);
        else if (tag !== step.tag) problem(rel, `case "${step.first}" does not have tag "${step.tag}"`);
      }
    }
    if (info?.station.play === 'rush-hour' && !steps.some((s) => families[s?.family]?.template === 'build')) {
      problem(rel, 'a rush-hour station needs a family with the build template');
    }
    stations[id] = steps.map((s) => ({ family: s?.family, tag: s?.tag, required: s?.required !== false }));
  }
}

const found = Object.keys(stations).length;
const missing = stationInfo.size - Object.keys(stations).filter((id) => stationInfo.has(id)).length;
console.log(`${found} stations, ${Object.keys(families).length} families, ${rules.size} rules; ${missing} stations have no content yet`);
if (args.strict && missing) problem('lines', `${missing} stations have no content`);
if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`${problems.length} problems, nothing written`);
  process.exit(1);
}
if (args.check) process.exit(0);

// Never delete anything this tool did not write.
const inside = (a, b) => a === b || a.startsWith(b + sep);
const marker = join(outDir, 'index.json');
const ours = () => existsSync(marker) && JSON.parse(readFileSync(marker, 'utf8')).generator === 'build-content';
if (inside(outDir, contentDir) || inside(contentDir, outDir)) {
  console.error(`${outDir}: the output folder overlaps the content folder`);
  process.exit(1);
}
if (OUTPUTS.some((n) => existsSync(join(outDir, n))) && !ours()) {
  console.error(`${outDir}: holds files this tool did not write`);
  process.exit(1);
}

const hash = createHash('sha256').update(JSON.stringify(curriculum));
for (const rel of [...copies.keys()].sort()) hash.update(`\0${rel}\0${copies.get(rel).length}\0`).update(copies.get(rel));
const fileOf = (map) => Object.fromEntries([...map.keys()].sort().map((id) => [id, map.get(id).file]));
const index = {
  generator: 'build-content',
  version: hash.digest('hex').slice(0, 16),
  model: { label: 'Simplified model' },
  curriculum,
  stations,
  families,
  rules: fileOf(rules),
  sources: fileOf(sources),
};

// The marker is written first, so a run that stops halfway can be repeated.
for (const name of OUTPUTS.slice(1)) rmSync(join(outDir, name), { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
writeFileSync(marker, `${JSON.stringify(index, null, 1)}\n`);
for (const [rel, bytes] of copies) {
  mkdirSync(dirname(join(outDir, rel)), { recursive: true });
  writeFileSync(join(outDir, rel), bytes);
}
console.log(`wrote ${copies.size + 1} files to ${outDir}, version ${index.version}`);
