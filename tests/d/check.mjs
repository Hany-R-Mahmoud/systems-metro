#!/usr/bin/env node
// node tests/d/check.mjs [--line L04] [--family lru-evict] [--seeds 200]  (docs/plan-d.md section 6)
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const { values: args } = parseArgs({
  options: { line: { type: 'string' }, family: { type: 'string' }, seeds: { type: 'string', default: '200' } },
});
const SEEDS = Number(args.seeds);
if (!Number.isInteger(SEEDS) || SEEDS < 1) throw new Error('--seeds needs a positive whole number');

const PIECES = new Set(('client dns cdn balancer gateway service cache database replica queue worker store '
  + 'search lock clock monitor zone').split(' '));
const TEMPLATES = ['order', 'trace', 'place', 'connect', 'sort', 'mark', 'dial', 'build'];
const FITS = { journey: ['trace', 'order'], workshop: ['place', 'connect', 'sort', 'mark', 'order', 'dial'] };
const GOLD = ['cache-aside', 'ttl-fresh', 'lru-evict', 'availability'];
const isLeadC = (family) => family.startsWith('rush-') || family.startsWith('_');

let failures = 0;
const fail = (where, what) => { failures++; console.log(`FAIL ${where}: ${what}`); };
const check = (ok, where, what) => { if (!ok) fail(where, what); return ok; };
const guard = (at, fn) => { try { return fn(); } catch (error) { fail(at, error.message); return null; } };
const rel = (path) => relative(ROOT, path);
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isList = Array.isArray;
const isObject = (v) => v !== null && typeof v === 'object' && !isList(v);
const unique = (list) => new Set(list).size === list.length;
const list = (dir) => (existsSync(dir) ? readdirSync(dir).filter((n) => !n.startsWith('.')).sort() : []);
const count = { families: 0, stations: 0, cases: 0, seeds: 0 };
const skipped = new Set(); // lead C's stations and families

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    fail(rel(path), error.code === 'ENOENT' ? 'missing file' : error.message);
    return null;
  }
}

// Key order never matters; where an entry says so, the order of its steps does not either.
function canon(v) {
  if (isList(v)) return v.map(canon);
  if (!isObject(v)) return v;
  return Object.fromEntries(Object.keys(v).sort().map((k) => {
    const loose = v.orderMatters === false && (k === 'steps' || k === 'answer') && isList(v[k]);
    return [k, loose ? canon(v[k]).map((x) => JSON.stringify(x)).sort() : canon(v[k])];
  }));
}
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

// ---- rules ----
const rules = new Map();
const sources = new Map();
const knowledgeDir = join(ROOT, 'content/knowledge');
const knowledgeFiles = [...new Set([...list(knowledgeDir), 'gold.json', ...(args.line ? [`${args.line}.json`] : [])])];
for (const file of knowledgeFiles.filter((f) => f.endsWith('.json'))) {
  const data = readJson(join(knowledgeDir, file));
  if (!data) continue;
  const where = `content/knowledge/${file}`;
  const gold = file === 'gold.json';
  const model = file === 'model.json'; // lead C's
  const nn = /^L(\d\d)\.json$/.exec(file)?.[1];
  check(gold || model || nn, where, 'file name is not gold.json, model.json or Lnn.json');
  const own = new Set();
  for (const s of data.ruleSources ?? []) {
    check(!own.has(s.id), where, `source ${s.id} listed twice`);
    own.add(s.id);
    check(!sources.has(s.id) || same({ ...sources.get(s.id), scope: '' }, { ...s, scope: '' }), where, `source ${s.id} differs from the one in another file`);
    sources.set(s.id, s);
    for (const k of ['id', 'publisher', 'url', 'version']) check(isText(s[k]), where, `source ${s.id} has no ${k}`);
  }
  for (const r of data.rules ?? []) {
    const at = `${where} ${r.id}`;
    check(!rules.has(r.id), at, 'rule id used twice');
    rules.set(r.id, { rule: r, at });
    if (!model) {
      const pattern = gold ? /^K([1-9]|1[0-2])$/ : new RegExp(`^K${Number(nn)}(0[1-9]|[1-9]\\d)$`);
      check(pattern.test(r.id), at, 'rule id does not fit the line');
    }
    check(['procedure', 'formula', 'fact', 'comparison', 'model'].includes(r.kind), at, `unknown kind ${r.kind}`);
    check(['exact', 'simplified'].includes(r.boundary), at, `unknown boundary ${r.boundary}`);
    for (const k of ['statement', 'misconception', 'section']) check(isText(r[k]), at, `no ${k}`);
    check(own.has(r.sourceId), at, `source ${r.sourceId} is not in ruleSources`);
    check(isList(r.dependsOn), at, 'dependsOn is not a list');
  }
}
for (const { rule, at } of rules.values()) {
  for (const id of rule.dependsOn ?? []) check(rules.has(id), at, `dependsOn unknown rule ${id}`);
}
const checkRules = (ids, where) => {
  if (!check(isList(ids) && ids.length > 0, where, 'no rules listed')) return;
  for (const id of ids) check(rules.has(id), where, `unknown rule ${id}`);
};

// ---- stations ----
function checkCardDiagram(d, where) {
  if (!check(isList(d?.nodes) && isList(d?.links ?? []), where, 'card has no diagram')) return;
  check(d.nodes.length >= 2 && d.nodes.length <= 7, where, `${d.nodes.length} diagram nodes, allowed 2 to 7`);
  check(unique(d.nodes.map((n) => n.id)), where, 'node ids repeat');
  const ids = new Set(d.nodes.map((n) => n.id));
  for (const n of d.nodes) {
    check(PIECES.has(n.piece), where, `unknown piece ${n.piece}`);
    check(isText(n.label) && n.label.length <= 14, where, `node label empty or over 14 characters: ${n.label}`);
  }
  for (const l of d.links ?? []) {
    check(ids.has(l.from) && ids.has(l.to), where, `link ${l.from} to ${l.to} names a missing node`);
    check(!(l.label?.length > 16), where, `link label over 16 characters: ${l.label}`);
  }
}

function templateOfFamily(family) {
  const path = join(ROOT, 'content/families', family, 'family.json');
  return existsSync(path) ? readJson(path)?.template : undefined;
}

const curriculum = readJson(join(ROOT, 'data/curriculum.json'));
const linesDir = join(ROOT, 'content/lines');
const named = new Map(); // family -> [station file]
const stationFiles = [];
const lines = args.line ? [args.line] : args.family ? [] : list(linesDir);
for (const lineId of lines) {
  const line = curriculum?.lines.find((l) => l.id === lineId);
  if (!check(line, `content/lines/${lineId}`, 'no such line in the curriculum')) continue;
  const dir = join(linesDir, lineId);
  const stationIds = new Set(line.stations.map((s) => s.id));
  for (const file of list(dir)) {
    if (file === 'titles.json') {
      for (const id of Object.keys(readJson(join(dir, file)) ?? {})) check(stationIds.has(id), `content/lines/${lineId}/titles.json`, `unknown station ${id}`);
    } else {
      check(stationIds.has(file.replace(/\.json$/, '')), `content/lines/${lineId}/${file}`, 'not a station of this line');
    }
  }
  for (const station of line.stations) {
    if (station.play === 'rush-hour') { skipped.add(station.id); continue; }
    const path = join(dir, `${station.id}.json`);
    // Only --line asks for the whole line; otherwise the files that are there are checked.
    if (!args.line && !existsSync(path)) continue;
    const data = readJson(path);
    if (!data) continue;
    count.stations++;
    stationFiles.push(path);
    const at = rel(path);
    check(data.id === station.id, at, `id is ${data.id}`);
    const points = data.card?.points;
    check(isList(points) && points.length >= 3 && points.length <= 6, at, 'card needs 3 to 6 points');
    (isList(points) ? points : []).forEach((p, i) => {
      check(isText(p), at, `point ${i + 1} is empty`);
      check(!(p?.length > 160), at, `point ${i + 1} is ${p?.length} characters, limit 160`);
    });
    checkCardDiagram(data.card?.diagram, at);
    checkRules(data.card?.rules, at);
    let resolves = false;
    for (const step of isList(data.steps) ? data.steps : []) {
      if (!check(isText(step.family) && isText(step.tag), at, 'step without family or tag')) continue;
      if (isLeadC(step.family)) { skipped.add(step.family); resolves = true; continue; }
      if (!named.has(step.family)) named.set(step.family, []);
      named.get(step.family).push(at);
      check(step.tag === step.family, at, `tag ${step.tag} is not the family name ${step.family}`);
      if (step.first !== undefined) {
        const file = join(ROOT, 'content/families', step.family, 'cases.json');
        const ids = existsSync(file) ? (readJson(file)?.cases ?? []).map((c) => c.id) : [];
        check(ids.includes(step.first), at, `first ${step.first} is not a case of ${step.family}`);
      }
      const template = templateOfFamily(step.family);
      if (!template) continue;
      resolves = true;
      const fits = FITS[station.play];
      check(!fits || fits.includes(template), at, `template ${template} of ${step.family} does not fit play ${station.play}`);
    }
    check(resolves, at, 'no family of this station resolves');
  }
}

// ---- views, with lead B's judge ----
const answerPath = join(ROOT, 'systems-metro/game/src/play/answer.js');
const views = existsSync(answerPath) ? await import(pathToFileURL(answerPath).href) : null;

const leaves = (v) => (isList(v) || isObject(v) ? Object.values(v).flatMap(leaves) : [v]);

// The view binds to the case, its answer is accepted and can be given with what is on the screen.
function checkView(family, mod, c, solved, at) {
  const { template } = family;
  const bound = views.bindView(family, c);

  const short = (text, max, what) => check(!(String(text ?? '').length > max), at, `${what} over ${max} characters: ${text}`);
  const some = (items, min, max, what, width) => {
    if (!check(isList(items) && items.length >= min && items.length <= max, at, `${items?.length ?? 0} ${what}, allowed ${min} to ${max}`)) return;
    check(unique(items.map((x) => x.id ?? x)), at, `${what} ids repeat`);
    for (const x of items) short(x.label, width, `${what} label`);
  };
  const long = [bound.facts.length > 3, bound.strips.length > 1, (bound.parts?.length ?? 0) > 3];
  check(long.filter(Boolean).length < 3, at, 'does not fit a phone: facts, strips and parts are all long');
  const nodes = bound.diagram?.nodes ?? [];
  const trays = (bound.parts ?? []).filter((p) => p.tiles).map((p) => p.tiles);
  short(bound.ask, 110, 'ask');
  check(bound.facts.length <= 6, at, 'over 6 facts');
  check(bound.strips.length <= 2 && bound.strips.every((s) => s.items.length <= 12), at, 'over 2 strips of 12');
  check(nodes.length <= 9, at, 'over 9 nodes');
  for (const n of nodes) {
    short(n.label, nodes.length > 6 ? 12 : 18, 'node label');
    check(n.slot || PIECES.has(n.piece), at, `unknown piece ${n.piece}`);
  }
  if (template === 'order') for (const tiles of trays.length ? trays : [bound.tiles]) some(tiles, 3, 8, 'tiles', 18);
  if (template === 'place') some(bound.tiles, 2, 8, 'tiles', 18);
  if (template === 'sort') { some(bound.items, 3, 8, 'items', 18); some(bound.bins, 2, 5, 'bins', 24); }
  if (template === 'mark') some(bound.items ?? bound.pickable ?? nodes, 1, 12, 'marks', 18);
  if (template === 'dial') some(bound.dials, 1, 6, 'dials', 24);
  if (mod.judge) return; // its right answers cannot be listed

  const input = { family, module: mod, case: c };
  const expected = views.plain(views.judge({ ...input, answer: undefined }).expected);
  check(views.judge({ ...input, answer: expected }).correct, at, 'judge refuses the expected answer');
  const cores = bound.parts !== undefined || bound.flags.length ? expected.parts : [expected];
  // A rounded dial must not land on the other side of the target the flag asks about.
  const shown = cores[0]?.availability;
  if (shown !== undefined) check((Number(shown) >= Number(c.target)) === solved.meetsTarget, at, `${shown} crosses the target ${c.target}`);
  if (template !== 'dial') {
    const ids = new Set([...(bound.tiles ?? []), ...trays.flat(), ...(bound.items ?? []), ...(bound.bins ?? []), ...nodes].map((x) => x.id));
    for (const id of leaves(cores)) check(ids.has(id), at, `the answer names ${id}, which is not on the screen`);
    return;
  }
  for (const core of cores) {
    for (const d of bound.dials) {
      if (d.decimals) check(d.decimals + String(Math.trunc(Math.abs(d.max))).length <= 7, at, `dial ${d.id} has over 7 digits`);
      const value = core?.[d.id];
      const n = Number(value);
      check(value !== undefined && n >= d.min && n <= d.max, at, `dial ${d.id} answer ${value} is outside ${d.min} to ${d.max}`);
      const steps = (n - d.min) / d.step;
      const onStep = d.decimals
        ? new RegExp(`^-?\\d+\\.\\d{${d.decimals}}$`).test(value)
        : Math.abs(steps - Math.round(steps)) < 1e-9;
      check(onStep, at, `dial ${d.id} answer ${value} is not on a step`);
      check(Math.abs(n - Number(d.start)) > 1e-9, at, `dial ${d.id} starts on its answer ${value}`);
    }
  }
}

// Hand-written answers test the view's mapping.
function checkSamples(family, meta, cases, mod) {
  const path = join(ROOT, 'tests/d/answers', `${family}.json`);
  const where = rel(path);
  const samples = readJson(path)?.samples;
  if (!samples) return;
  for (const right of [true, false]) {
    check(samples.filter((s) => s.correct === right).length >= 2, where, `fewer than 2 answers with correct ${right}`);
  }
  samples.forEach((s, i) => {
    const at = `${where} sample ${i + 1}`;
    const c = cases.find((x) => x.id === s.case);
    if (!check(c && typeof s.correct === 'boolean' && s.answer !== undefined, at, 'needs a known case, an answer and correct')) return;
    if (!views || !mod) return;
    guard(at, () => {
      if (!mod.judge) {
        for (const { id } of views.bindView(meta, c).flags) {
          check(typeof s.answer.flags?.[id] === 'boolean', at, `flag ${id} must be true or false`);
        }
      }
      const { correct } = views.judge({ family: meta, module: mod, case: c, answer: s.answer });
      check(correct === s.correct, at, `judge says ${correct}, the sample says ${s.correct}`);
    });
  });
}

// ---- lead B's own view and card checker ----
const viewChecker = join(ROOT, 'tests/b/check-view.mjs');
function runViewChecker(target) {
  if (!existsSync(viewChecker)) return;
  try {
    execFileSync(process.execPath, [viewChecker, rel(target)], { cwd: ROOT, timeout: 60000, stdio: ['pipe', 'pipe', 'pipe'] });
  } catch (error) {
    const lines = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim().split('\n').filter(Boolean);
    for (const line of lines.length ? lines.slice(0, 10) : [error.message]) fail(`check-view ${rel(target)}`, line);
  }
}
for (const target of stationFiles) runViewChecker(target);

// ---- families ----
function runOracle(family, cases) {
  const file = join(ROOT, 'oracle/families', `${family}.py`);
  const where = rel(file);
  if (!check(existsSync(file), where, 'missing file')) return null;
  try {
    const out = execFileSync('python3', [file], {
      input: JSON.stringify({ cases }), timeout: 60000, maxBuffer: 1 << 26, stdio: ['pipe', 'pipe', 'pipe'],
    });
    const data = JSON.parse(out);
    check(data.family === family, where, `prints family ${data.family}`);
    const answers = new Map((data.answers ?? []).map((a) => [a.id, a]));
    check(data.answers?.length === cases.length && cases.every((c) => answers.has(c.id)), where, 'answer ids differ from the case ids');
    return answers;
  } catch (error) {
    fail(where, String(error.stderr?.toString().trim().split('\n').pop() || error.message));
    return null;
  }
}

async function checkFamily(family) {
  const dir = join(ROOT, 'content/families', family);
  const where = `content/families/${family}`;
  const metaPath = join(dir, 'family.json');
  if (!check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(family), where, 'family name is not lower-case words with hyphens')) return;
  if (!check(existsSync(dir), where, `missing folder, named by ${named.get(family)?.[0] ?? 'the command line'}`)) return;

  const meta = readJson(metaPath);
  const casesFile = readJson(join(dir, 'cases.json'));
  const expectedFile = readJson(join(dir, 'expected.json'));
  const gold = GOLD.includes(family);
  if (gold) {
    for (const [name, source] of [['cases.json', 'cases'], ['expected.json', 'expected']]) {
      const copy = join(dir, name);
      const original = join(ROOT, 'data', source, `${family}.json`);
      if (existsSync(copy) && existsSync(original)) check(readFileSync(copy, 'utf8') === readFileSync(original, 'utf8'), rel(copy), `differs from data/${source}`);
    }
  }
  if (meta) {
    check(meta.family === family, rel(metaPath), `family is ${meta.family}`);
    check(TEMPLATES.includes(meta.template), rel(metaPath), `unknown template ${meta.template}`);
    check(isText(meta.replay), rel(metaPath), 'no replay');
    check(isObject(meta.view) && Object.keys(meta.view).length > 0, rel(metaPath), 'no view');
    checkRules(meta.rules, rel(metaPath));
  }

  const cases = casesFile?.cases ?? [];
  count.cases += cases.length;
  if (casesFile) {
    check(casesFile.family === family, `${where}/cases.json`, `family is ${casesFile.family}`);
    check(cases.length >= 8, `${where}/cases.json`, `${cases.length} cases, at least 8 needed`);
    check(unique(cases.map((c) => c.id)), `${where}/cases.json`, 'case ids repeat');
  }
  for (const c of cases) {
    const at = `${where} ${c.id}`;
    check(isText(c.id) && isText(c.ask) && c.ask.length <= 110, at, 'case without id, or ask empty or over 110 characters');
    check(c.tag === family, at, `tag ${c.tag} is not the family name`);
    checkRules(c.rules, at);
  }

  const expected = new Map((expectedFile?.answers ?? []).map((a) => [a.id, a]));
  if (expectedFile) {
    check(expectedFile.family === family, `${where}/expected.json`, `family is ${expectedFile.family}`);
    check(same(expectedFile.answers?.map((a) => a.id).sort(), cases.map((c) => c.id).sort()), `${where}/expected.json`, 'ids differ from cases.json');
    if (!gold) {
      for (const a of expected.values()) {
        check(a.answer !== undefined, `${where} ${a.id}`, 'key has no answer');
        checkRules(a.rules ?? (a.rule ? [a.rule] : []), `${where} ${a.id}`);
      }
    }
  }

  const oracle = casesFile ? runOracle(family, cases) : null;
  if (oracle && expectedFile) {
    for (const c of cases) check(same(oracle.get(c.id), expected.get(c.id)), `${where} ${c.id}`, 'oracle differs from expected.json');
  }

  let mod = null;
  const solvePath = join(dir, 'solve.js');
  if (check(existsSync(solvePath), rel(solvePath), 'missing file')) {
    try {
      mod = await import(pathToFileURL(solvePath).href);
    } catch (error) {
      fail(rel(solvePath), error.message);
    }
  }
  if (mod && !check(['solve', 'generate'].every((n) => typeof mod[n] === 'function'), rel(solvePath), 'must export solve and generate')) mod = null;
  if (meta) checkSamples(family, meta, cases, mod);
  runViewChecker(dir);
  if (!mod) return;

  for (const c of cases) {
    const at = `${where} ${c.id}`;
    const key = expected.get(c.id);
    guard(at, () => {
      const solved = mod.solve(c);
      if (key) check(same({ id: c.id, ...solved }, key), at, 'solve differs from expected.json');
      if (views && meta) checkView(meta, mod, c, solved, at);
    });
  }

  const seeded = [];
  const distinct = new Set();
  for (let seed = 0; seed < SEEDS; seed++) {
    const at = `${where} seed ${seed}`;
    const c = guard(at, () => {
      const made = mod.generate(seed);
      check(same(made, mod.generate(seed, family)), at, 'generate is not repeatable, or the tag changes the case');
      check(made.id === `${family}-seed-${seed}`, at, `id is ${made.id}`);
      check(made.tag === family, at, `tag is ${made.tag}`);
      return made;
    });
    if (!c) break;
    seeded.push(c);
    const { id, note, ask, ...inputs } = c;
    distinct.add(JSON.stringify(canon(inputs)));
  }
  count.seeds += seeded.length;
  const fixedPool = /fixed/i.test(meta?.replay ?? '');
  const needed = Math.ceil((fixedPool ? 20 : 60) * Math.min(SEEDS, 200) / 200);
  check(distinct.size >= needed, where, `${distinct.size} distinct generated cases, ${needed} needed${fixedPool ? '' : ' (20 if replay says the set of facts is "fixed")'}`);

  const answers = seeded.length ? runOracle(family, seeded) : null;
  // One line per kind of failure is enough over hundreds of seeds.
  let differs = 0;
  let first = '';
  let viewOk = Boolean(views && meta);
  for (const c of seeded) {
    guard(`${where} ${c.id}`, () => {
      const solved = mod.solve(c);
      if (answers && !same({ id: c.id, ...solved }, answers.get(c.id))) { differs++; first ||= c.id; }
      if (!viewOk) return;
      const before = failures;
      viewOk = false; // stays false if the view throws
      checkView(meta, mod, c, solved, `${where} ${c.id}`);
      viewOk = failures === before;
    });
  }
  check(differs === 0, where, `solve differs from the oracle on ${differs} seeds, first ${first}`);
}

const families = args.family ? [args.family]
  : args.line ? [...named.keys()].sort()
    : [...new Set([...list(join(ROOT, 'content/families')), ...named.keys()])].sort();
for (const family of families) {
  if (isLeadC(family)) { skipped.add(family); continue; }
  const before = failures;
  await checkFamily(family);
  count.families++;
  console.log(`${failures === before ? 'ok  ' : 'FAIL'} family ${family}`);
}
if (skipped.size) console.log(`skipped (lead C): ${[...skipped].sort().join(', ')}`);
if (!views) console.log(`SKIPPED: views (${rel(answerPath)} is not here yet; the line isn't ready to merge)`);
if (!existsSync(viewChecker)) console.log(`SKIPPED: check-view (${rel(viewChecker)} is not here yet)`);
if (count.families + count.stations === 0) fail('check', 'nothing was checked');
console.log(`${count.families} families, ${count.cases} cases, ${count.seeds} seeds, ${count.stations} stations, ${rules.size} rules: ${failures} failures`);
process.exitCode = failures ? 1 : 0;
