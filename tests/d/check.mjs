#!/usr/bin/env node
// node tests/d/check.mjs [--line L04] [--family lru-evict ...] [--seeds 200]  (docs/plan-d.md section 6)
import { execFileSync } from 'node:child_process';
import { closeSync, existsSync, mkdtempSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const { values: args } = parseArgs({
  options: { line: { type: 'string' }, family: { type: 'string', multiple: true }, seeds: { type: 'string', default: '200' } },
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
const goldRules = new Map((readJson(join(knowledgeDir, 'gold.json'))?.rules ?? []).map((r) => [r.id, r]));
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
    // Amendments 10 and 11: a line file may hold a gold rule with another statement and boundary, and nothing else changed. Players read that one.
    if (gold && rules.get(r.id)?.rule.rewords) continue;
    check(!rules.has(r.id), at, 'rule id used twice');
    if (r.rewords !== undefined) {
      const { rewords, statement, boundary, boundaryNote, ...rest } = r;
      const { statement: first, boundary: was, boundaryNote: none, ...others } = goldRules.get(r.id) ?? {};
      check(!gold && rewords === 'gold.json' && goldRules.has(r.id), at, 'rewords must name gold.json, from a line file, for a rule it has');
      check(same(rest, others), at, 'a reworded rule differs from its gold rule in more than the statement and the boundary');
      check(isText(statement) && statement !== first, at, 'a reworded rule needs a statement of its own');
      check(['exact', 'simplified'].includes(boundary), at, `unknown boundary ${boundary}`);
      check(boundary === 'exact' || isText(boundaryNote), at, 'a rule that is not exact needs a boundaryNote');
      rules.set(r.id, { rule: r, at });
      continue;
    }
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
// stations added after a line's last one (amendment 12)
for (const line of curriculum?.lines ?? []) {
  const path = join(ROOT, 'content/lines', line.id, 'added.json');
  if (existsSync(path)) line.stations.push(...(readJson(path) ?? []));
}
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
    } else if (file !== 'added.json') {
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
  if (template === 'sort') {
    for (const part of bound.parts ?? [{}]) some(part.items ?? bound.items, 3, 8, 'items', 18);
    some(bound.bins, 2, 5, 'bins', 24);
  }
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
    const own = (bound.parts ?? []).flatMap((p) => p.items ?? []);
    const ids = new Set([...(bound.tiles ?? []), ...trays.flat(), ...(bound.items ?? []), ...own, ...(bound.bins ?? []), ...nodes].map((x) => x.id));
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
function runOracle(family, cases, asked = []) {
  const file = join(ROOT, 'oracle/families', `${family}.py`);
  const where = rel(file);
  if (!check(existsSync(file), where, 'missing file')) return null;
  try {
    // Input comes from a file: on macOS a piped stdin sometimes never reaches its end, and the oracle waits for ever.
    const dir = mkdtempSync(join(tmpdir(), 'oracle-'));
    let out, input;
    try {
      writeFileSync(join(dir, 'in.json'), JSON.stringify({ cases, answers: asked }));
      input = openSync(join(dir, 'in.json'), 'r');
      out = execFileSync('python3', [file], { timeout: 180000, maxBuffer: 1 << 26, stdio: [input, 'pipe', 'pipe'] });
    } finally {
      if (input !== undefined) closeSync(input);
      rmSync(dir, { recursive: true, force: true });
    }
    const data = JSON.parse(out);
    check(data.family === family, where, `prints family ${data.family}`);
    const answers = new Map((data.answers ?? []).map((a) => [a.id, a]));
    check(data.answers?.length === cases.length && cases.every((c) => answers.has(c.id)), where, 'answer ids differ from the case ids');
    if (asked.length) check(data.verdicts?.length === asked.length, where, 'verdicts do not match the answers asked');
    return { answers, verdicts: data.verdicts ?? [] };
  } catch (error) {
    fail(where, String(error.stderr?.toString().trim().split('\n').pop() || error.message));
    return null;
  }
}

// ---- cause steps, families with their own judge (plan section 8) ----
const MOST = 2000; // every possible answer is tried when there are no more than this
const MALFORMED = [undefined, null, {}, 'x', { parts: [] }, { parts: [null] }, { parts: [['?']] }];

// Every list of up to max ids, shortest first. Without order each choice is listed once.
function lists(ids, max, ordered, repeat) {
  const out = [[]];
  for (let i = 0; i < out.length && out.length <= MOST; i++) {
    if (out[i].length >= max) continue;
    const from = ordered || !out[i].length ? 0 : ids.indexOf(out[i].at(-1)) + (repeat ? 0 : 1);
    for (const id of ids.slice(from)) if (repeat || !out[i].includes(id)) out.push([...out[i], id]);
  }
  return out;
}

// One pick from each list of values; null past MOST.
const product = (choices) => choices.reduce((all, values) => (
  all && all.length * values.length <= MOST ? all.flatMap((a) => values.map((v) => [...a, v])) : null), [[]]);

// Every answer the template can return for the bound view; null past MOST.
function allAnswers(template, bound) {
  const nodes = bound.diagram?.nodes ?? [];
  const idsOf = (items) => items.map((x) => x.id ?? x);
  let parts;
  if (template === 'mark') {
    const ids = idsOf(bound.items ?? bound.pickable ?? nodes);
    parts = (bound.parts ?? [{}]).map((p) => lists(ids, p.max ?? bound.max ?? bound.total ?? (p.repeat ? MOST : ids.length), p.ordered, p.repeat));
  } else if (template === 'connect') {
    const ids = idsOf(nodes);
    const pairs = ids.flatMap((a, i) => ids.filter((b, k) => (bound.directed === false ? k > i : k !== i)).map((b) => [a, b]));
    parts = [lists(pairs, bound.max ?? pairs.length, false, false)];
  } else if (template === 'order') {
    parts = (bound.parts ?? [{}]).map((p) => {
      const ids = idsOf(p.tiles ?? bound.tiles);
      return lists(ids, ids.length, true, bound.repeat);
    });
  } else if (template === 'sort') {
    parts = (bound.parts ?? [{}]).map((p) => {
      const ids = idsOf(p.items ?? bound.items);
      return product(ids.map(() => idsOf(bound.bins)))?.map((bins) => Object.fromEntries(ids.map((id, i) => [id, bins[i]])));
    });
  } else if (template === 'place') {
    const slots = nodes.filter((n) => n.slot).map((n) => n.id);
    const picks = product(slots.map(() => idsOf(bound.tiles)));
    parts = [picks && picks.filter((p) => bound.tiles.every((t) => p.filter((id) => id === t.id).length <= t.count))
      .map((p) => Object.fromEntries(slots.map((s, i) => [s, p[i]])))];
  } else if (template === 'dial') {
    const picks = product(bound.dials.map((d) => Array.from({ length: Math.round((d.max - d.min) / d.step) + 1 },
      (_, i) => (d.decimals ? (d.min + i * d.step).toFixed(d.decimals) : d.min + i * d.step))));
    parts = [picks && picks.map((p) => Object.fromEntries(bound.dials.map((d, i) => [d.id, p[i]])))];
  } else {
    throw new Error(`cannot list the answers of template ${template}`);
  }
  if (parts.some((p) => !p || p.length > MOST)) return null;
  if (bound.parts === undefined && !bound.flags.length) return parts[0];
  // `total` limits all trays together; the board takes no more picks than that.
  const cores = product(parts)?.filter((p) => bound.total === undefined || p.flat().length <= bound.total);
  const flags = product(bound.flags.map(() => [false, true]));
  if (!cores || cores.length * flags.length > MOST) return null;
  return cores.flatMap((p) => flags.map((f) => (bound.flags.length
    ? { parts: p, flags: Object.fromEntries(bound.flags.map((x, i) => [x.id, f[i]])) }
    : { parts: p })));
}

// One spelling per answer, so that lists whose order does not count compare equal.
function spelling(template, bound) {
  const core = (a, i) => {
    if (template === 'mark' && !bound.parts?.[i]?.ordered) return [...a].sort();
    if (template === 'connect') return a.map((p) => JSON.stringify(bound.directed === false ? [...p].sort() : p)).sort();
    return a;
  };
  return (a) => JSON.stringify(canon(a?.parts ? { ...a, parts: a.parts.map(core) } : core(a, 0)));
}

// What each tick or cross of a cause replay stands for. Every one, in whatever frame it shows, has to agree.
// A value is a field of judge's result, or is worked out here from the case and the answer. A family that
// draws a mark without a goal here fails.
const MARK_GOALS = {
  'availability-cause': (c, a, v) => Object.fromEntries(c.stages.map((_, i) => [`stage-${i + 1}`, v.reaches && v.affordable])),
  'backoff-times-cause': (c, a, v) => ({ server: v.withinLimit && v.inTime }),
  'breaker-state-cause': (c, a, v) => ({ breaker: v.calm && v.inTime }),
  'crack-cost-cause': (c, a, v) => ({ app: v.login, thief: v.thief }),
  'offset-resume-cause': (c, a, v) => ({ offsets: v.correct }),
  'pool-size-cause': (c, a, v) => (v.fits ? { pay: v.payHolds, search: v.searchHolds } : {}),
  'quorum-size-cause': (c, a, v) => ({ a: v.survives, b: v.oneLeader, up: v.fewest }),
  'revoke-window-cause': (c, a, v) => ({ issuer: v.rare, api: v.out }),
  'timeout-cut-cause': (c, a, v) => ({ caller: v.fewCut, server: v.freed }),
  'vector-order-cause': (c, a, v) => {
    const added = Array.isArray(a) && a.length === 1 ? a : [];
    if (v.allowed === false) return Object.fromEntries(added[0].map((id) => [id, false]));
    const messages = [...c.messages.map((m) => [m.from, m.to]), ...added];
    const at = new Map(c.events.map((e) => [e.id, e.at])); // [tick, gauge]
    // Happened before, by walking: a later event of the same gauge, or a message.
    const reaches = (from, to) => {
      const seen = new Set([from]);
      for (const id of seen) {
        const [tick, gauge] = at.get(id);
        for (const e of c.events) if (e.at[1] === gauge && e.at[0] > tick) seen.add(e.id);
        for (const [s, r] of messages) if (s === id) seen.add(r);
      }
      return seen.has(to);
    };
    const linked = (x, y) => reaches(x, y) || reaches(y, x);
    const { order: [x, y], apart } = c.goal;
    return { [x]: linked(x, y), [y]: linked(x, y), [apart]: !linked(apart, x) && !linked(apart, y) };
  },
  'warm-or-cold-cause': (c, a, v) => ({ platform: v.coldOk, copies: v.costOk }),
};

// The other things the board draws as bad, a cross on a node or "!" on a full one, tell of an event.
// Each gets the board as it stands after every frame, and says whether that is what happened.
const over = (s) => Object.keys(s.load ?? {}).filter((id) => s.load[id] > 1);
const EVENTS = {
  // A stage is off only when it has no copy.
  'availability-cause': (c, a, v, states) => states.every((s, i) => (s.off ?? []).every((id) => a[`s${id.slice(6)}`] === 0)
    && (i < states.length - 1 || s.off.length === c.stages.filter((_, k) => a[`s${k + 1}`] === 0).length)),
  // The consumer is down in the one frame of the crash and back by the end.
  'offset-resume-cause': (c, a, v, states) => states.filter((s) => s.off?.includes('consumer')).length === 1 && !states.at(-1).off.length,
  // Pay calls may pile up on the slow day (frames 4 and 5); else only a pool under its normal load is full.
  'pool-size-cause': (c, a, v, states) => states.every((s, i) => over(s).every((id) => (
    c[id].rate * (i === 3 || i === 4 ? c[id].slowMs : c[id].ms) > a[id] * 1000))),
  // As many copies are down as the case says, and none of them answers: not the write, not the read.
  'quorum-pick-cause': (c, a, v, states) => states.every((s, i) => s.off.length === c.down
    && s.off.every((id) => !s.badges?.[id]?.startsWith('reads') && (i !== 1 || s.badges?.[id] !== 'written'))),
  // The lost nodes are shown lost, and every node is up again at the end.
  'quorum-size-cause': (c, a, v, states) => states.some((s) => s.off.includes('gone')) && !states.at(-1).off.length,
  // A shard is full only if it ends over its share, and at the end every such shard is.
  'shard-place-cause': (c, a, v, states) => {
    if (!v.held) return true;
    const full = v.held.flatMap((n, i) => (n > c.share ? [`s${i + 1}`] : []));
    return states.every((s) => over(s).every((id) => full.includes(id))) && same(over(states.at(-1)).sort(), full);
  },
};

// No frame of a cause step contradicts the verdict.
function checkReplay(family, mod, c, answers, need) {
  const rightNotes = new Set();
  const wrong = [];
  for (const answer of answers) {
    const verdict = mod.judge(c, answer);
    const frames = mod.replay(c, answer);
    // A board key left out keeps its last value.
    let board = {};
    const states = frames.map((f) => (board = { ...board, ...f.board }));
    const values = Object.values(board.marks ?? {});
    const bad = values.some((m) => m === 'wrong' || m === 'missed');
    const { note } = frames.at(-1);
    if (verdict.correct) {
      need(!bad, 'last frame marks a right answer wrong', c, answer);
      need(!/^Wrong/.test(note), 'last note of a right answer starts with "Wrong"', c, answer);
      rightNotes.add(note);
    } else {
      need(!values.length || bad, 'last frame has no wrong mark for a wrong answer', c, answer);
      need(!/^Right/.test(note), 'last note of a wrong answer starts with "Right"', c, answer);
      wrong.push({ note, answer });
    }
    // A missing answer has no goals to mark.
    if (!verdict.notes) continue;
    const goals = MARK_GOALS[family]?.(c, answer, verdict) ?? {};
    states.forEach((s, i) => {
      for (const [id, mark] of Object.entries(s.marks ?? {})) {
        need((mark === 'right' && goals[id] === true) || (mark === 'wrong' && goals[id] === false),
          `frame ${i + 1}: mark "${id}" disagrees with its goal, or has none`, c, answer);
      }
    });
    const drawn = states.some((s) => s.off?.length || over(s).length || Object.values(s.lost ?? {}).some(Boolean));
    if (EVENTS[family]) need(EVENTS[family](c, answer, verdict, states), 'a node is shown off or full when it was not', c, answer);
    else need(!drawn, 'a node is shown off, lost or full, and no test says when that is true', c, answer);
  }
  for (const { note, answer } of wrong) need(!rightNotes.has(note), 'a wrong answer ends on the note of a right one', c, answer);
}

// ---- call steps: the note of a wrong answer (contract amendment 8). Counted here on its own, never by notes.js. ----
const coresOf = (bound, a) => (bound.parts !== undefined || bound.flags.length ? a.parts : [a]);

// The mistakes of an answer against one accepted answer.
function tally(template, bound, answer, accepted) {
  const t = { wrong: 0, loose: 0, total: 0, missed: 0, extra: 0, moved: false, short: 0, long: 0, both: 0, off: 0, out: false, tallies: [] };
  t.switches = bound.flags.filter((x) => answer.flags[x.id] !== accepted.flags[x.id]).length;
  const sequence = template === 'order' || template === 'trace';
  coresOf(bound, accepted).forEach((entry, i) => {
    const want = entry.list ?? entry;
    const got = coresOf(bound, answer)[i];
    if (!isList(want)) {
      for (const [k, v] of Object.entries(want)) {
        t.total++;
        if (!Object.hasOwn(got, k)) t.out = true;
        if (!(template === 'dial' ? Math.abs(got[k] - v) < 1e-9 : got[k] === v)) t.wrong++;
      }
      return;
    }
    const spell = (x) => (template === 'connect' && bound.directed === false ? [...x].sort() : [x].flat()).join(' ');
    const [mine, right] = [got.map(spell), want.map(spell)];
    const ordered = entry.orderMatters ?? (sequence || (template === 'mark' && bound.parts?.[i]?.ordered === true));
    const longer = mine.length > right.length ? mine : right;
    const misplaced = longer.filter((_, n) => mine[n] !== right[n]).length;
    if (sequence) t.total += longer.length;
    if (sequence) {
      if (mine.length < right.length) t.short += right.length - mine.length;
      else t.long += mine.length - right.length;
      const both = Math.min(mine.length, right.length);
      t.both += both;
      if (ordered) t.off += mine.slice(0, both).filter((x, n) => x !== right[n]).length;
      else t.off += both - [...new Set(mine)].reduce((n, x) => n + Math.min(mine.filter((y) => y === x).length, right.filter((y) => y === x).length), 0);
    }
    if (sequence && ordered) {
      t.wrong += misplaced;
      return;
    }
    const spare = [...mine];
    let missed = 0;
    for (const id of right) {
      if (spare.includes(id)) spare.splice(spare.indexOf(id), 1);
      else missed++;
    }
    t.missed += missed;
    t.extra += spare.length;
    // [times picked, times right] of every card
    for (const id of new Set(mine.concat(right))) t.tallies.push([mine, right].map((l) => l.reduce((n, x) => n + (x === id), 0)));
    if (sequence) t.loose += Math.max(missed, spare.length);
    else if (ordered && !missed && !spare.length && misplaced) t.moved = true;
  });
  if (template === 'mark') t.rest = t.missed + t.extra || Number(t.moved);
  else if (template === 'connect') t.rest = t.missed + t.extra;
  else if (sequence) t.rest = t.wrong ? t.wrong + t.loose : t.missed + t.extra;
  else t.rest = t.wrong;
  return t;
}

const WORDS = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
const count_ = (word) => WORDS.indexOf(word.toLowerCase());

// Is the sentence one of the allowed ones, whole, with every number and direction right for this answer?
function isTrue(note, template, bound, answer, accepted) {
  const all = accepted.map((a) => tally(template, bound, answer, a));
  const t = all.reduce((a, b) => (b.rest + b.switches < a.rest + a.switches ? b : a));
  const s = bound.flags.length;
  const be = (n) => (Number(n) === 1 ? 'is' : 'are');
  if (!note.endsWith('.')) return false;
  let body = note.slice(0, -1);
  if (t.switches) {
    const alone = s === 1 ? 'The switch is wrong' : `${t.switches} of ${s} switches ${be(t.switches)} wrong`;
    if (!t.rest) return body === alone;
    const so = s === 1 ? ', and so is the switch' : `, and so ${be(t.switches)} ${t.switches} of ${s} switches`;
    const also = s === 1 ? ', and the switch is wrong' : `, and ${t.switches} of ${s} switches ${be(t.switches)} wrong`;
    const tail = [so, also].find((x) => body.endsWith(x));
    if (!tail) return false;
    body = body.slice(0, -tail.length);
    if (body.endsWith(' wrong') !== (tail === so)) return false;
  }
  if (!t.rest) return false;

  const is = (name) => template === name;
  const sequence = is('order') || is('trace');
  const repeat = is('mark') && (bound.parts ?? [bound]).some((p) => p.repeat ?? bound.repeat);
  // the count of a card is off when it belongs and was picked, but not as often as it should
  const uneasy = repeat ? t.tallies.filter(([n, m]) => n > 0 && m > 0 && n !== m) : [];
  const plainMark = (is('mark') && !uneasy.length) || (sequence && !t.wrong);
  const uneven = t.wrong > 0 && t.loose > 0;
  const cut = t.short > 0 || t.long > 0;
  const counted = (n, total, verb, forms, want = t.wrong) => Number(n) === want && Number(total) === t.total && verb === forms[Number(n) === 1 ? 0 : 1];
  const picked = (missed, extra) => missed === t.missed && extra === t.extra;
  const belong = (n, verb) => verb === (Number(n) === 1 ? 'does' : 'do');
  const lines = (n, word) => word === (Number(n) === 1 ? 'line' : 'lines');
  const value = (a) => Number(Object.values(coresOf(bound, a)[0])[0]);
  const side = () => (accepted.every((a) => value(answer) > value(a)) ? 'too high'
    : accepted.every((a) => value(answer) < value(a)) ? 'too low' : 'wrong');
  const patterns = [
    [/^(\d+) of (\d+) (is|are) in the wrong group$/, (n, m, v) => is('sort') && !t.out && counted(n, m, v, ['is', 'are'])],
    [/^(\d+) of (\d+) (is|are) not in the right group$/, (n, m, v) => is('sort') && t.out && counted(n, m, v, ['is', 'are'])],
    [/^(\d+) of (\d+) places (holds|hold) the wrong piece$/, (n, m, v) => is('place') && !t.out && counted(n, m, v, ['holds', 'hold'])],
    [/^(\d+) of (\d+) places (is|are) wrong$/, (n, m, v) => ((is('place') && t.out) || (is('order') && uneven && !cut)) && counted(n, m, v, ['is', 'are'], t.wrong + t.loose)],
    [/^(\d+) of (\d+) places (holds|hold) the wrong step$/, (n, m, v) => is('order') && !uneven && !cut && counted(n, m, v, ['holds', 'hold'])],
    [/^(\d+) of (\d+) stops on your route (is|are) wrong$/, (n, m, v) => is('trace') && !uneven && !cut && counted(n, m, v, ['is', 'are'])],
    [/^(\d+) of (\d+) stops (is|are) wrong$/, (n, m, v) => is('trace') && uneven && !cut && counted(n, m, v, ['is', 'are'], t.wrong + t.loose)],
    // the length on its own, then what is out of place among the steps both have a place for
    [/^Your (order is|lists are|route is|routes are) (?:(\d+) (steps?|stops?) short)?( and )?(?:(\d+) (steps?|stops?) too long)?(?:, and (.+) out of place)?$/,
      (name, short, a, and, long, b, off) => {
        const several = bound.parts?.length > 1;
        const word = is('order') ? 'step' : 'stop';
        const plural = (n) => (n === 1 ? word : `${word}s`);
        const amount = (n, unit, want) => (n === undefined ? want === 0 : Number(n) === want && want > 0 && unit === plural(want));
        const mixed = t.short > 0 && t.long > 0;
        let rest;
        if (t.off && !mixed) {
          if (t.long) rest = `${t.off} of the rest ${be(t.off)}`;
          else rest = t.both === 1 ? `your one ${word} is` : `${t.off} of your ${t.both} ${plural(t.both)} ${be(t.off)}`;
        }
        return sequence && t.wrong > 0 && cut && off === rest && (and !== undefined) === mixed
          && name === (is('order') ? (several ? 'lists are' : 'order is') : several ? 'routes are' : 'route is')
          && amount(short, a, t.short) && amount(long, b, t.long);
      }],
    [/^Your picks are in the wrong order$/, () => is('mark') && !t.missed && !t.extra && t.moved],
    [/^You missed (\d+)$/, (n) => plainMark && picked(Number(n), 0)],
    [/^You picked (\d+) that (does|do) not belong$/, (n, v) => plainMark && picked(0, Number(n)) && belong(n, v)],
    [/^You missed ([1-9]\d*) and picked ([1-9]\d*) that (does|do) not belong$/, (m, n, v) => plainMark && picked(Number(m), Number(n)) && belong(n, v)],
    [/^You (?:missed (\d+)(,?) and )?picked (.+ often(?: enough)?)$/, (n, comma, rest) => {
      const add = (list) => list.reduce((a, b) => a + b, 0);
      const cards = (k) => `${k} card${k === 1 ? '' : 's'}`;
      const [stray, more, less] = [add(t.tallies.filter(([, m]) => !m).map(([k]) => k)), uneasy.filter(([a, m]) => a > m).length, uneasy.filter(([a, m]) => a < m).length];
      const want = [stray && `${stray} that ${stray === 1 ? 'does' : 'do'} not belong`, more && `${cards(more)} too often`, less && `${cards(less)} not often enough`].filter(Boolean);
      return uneasy.length > 0 && (n === undefined || (comma === ',') === want.length > 1) && Number(n ?? 0) === add(t.tallies.filter(([k]) => !k).map(([, m]) => m))
        && rest === want.join(', ').replace(/, ([^,]*)$/, ' and $1');
    }],
    [/^You missed (\d+) (lines?)$/, (n, w) => is('connect') && picked(Number(n), 0) && lines(n, w)],
    [/^You drew (\d+) (lines?) that (does|do) not belong$/, (n, w, v) => is('connect') && picked(0, Number(n)) && lines(n, w) && belong(n, v)],
    [/^You missed ([1-9]\d*) (lines?) and drew ([1-9]\d*) that (does|do) not belong$/,
      (m, w, n, v) => is('connect') && picked(Number(m), Number(n)) && lines(m, w) && belong(n, v)],
    [/^Your number is (too high|too low|wrong)$/, (d) => is('dial') && t.total === 1 && d === side()],
    [/^([A-Z][a-z]+) of the ([a-z]+) numbers (is|are) wrong$/,
      (n, m, v) => is('dial') && t.wrong < t.total && counted(count_(n), count_(m), v, ['is', 'are'])],
    [/^Both numbers are wrong$/, () => is('dial') && t.total === 2 && t.wrong === 2],
    [/^All ([a-z]+) numbers are wrong$/, (m) => is('dial') && t.total > 2 && t.wrong === t.total && count_(m) === t.total],
  ];
  return patterns.some(([pattern, holds]) => {
    const found = pattern.exec(body);
    return found !== null && holds(...found.slice(1));
  });
}

// Extreme answers, and every one-step change of the accepted one. Call steps have no listed tempting answers.
function tries(template, bound, accepted) {
  const idsOf = (items) => items.map((x) => x.id ?? x);
  const nodes = bound.diagram?.nodes ?? [];
  const sides = coresOf(bound, accepted).map((entry, i) => {
    const part = bound.parts?.[i];
    const want = entry.list ?? entry;
    if (template === 'dial') {
      const at = (d, v) => (d.decimals ? Math.min(d.max, Math.max(d.min, v)).toFixed(d.decimals) : Math.min(d.max, Math.max(d.min, v)));
      const step = (d) => d.step ?? 10 ** -d.decimals;
      return {
        extreme: ['min', 'max'].map((end) => Object.fromEntries(bound.dials.map((d) => [d.id, at(d, d[end])]))),
        near: bound.dials.flatMap((d) => [Number(want[d.id]) - step(d), Number(want[d.id]) + step(d), d.min, d.max]
          .map((v) => ({ ...want, [d.id]: at(d, v) }))),
      };
    }
    if (template === 'sort' || template === 'place') {
      const keys = Object.keys(want);
      const values = idsOf(template === 'sort' ? bound.bins : bound.tiles);
      return {
        extreme: [...values.map((v) => Object.fromEntries(keys.map((k) => [k, v]))), {}],
        near: keys.flatMap((k) => [...values.map((v) => ({ ...want, [k]: v })),
          Object.fromEntries(Object.entries(want).filter(([other]) => other !== k))]),
      };
    }
    let ids;
    if (template === 'connect') ids = idsOf(nodes).flatMap((a) => idsOf(nodes).filter((b) => b !== a).map((b) => [a, b]));
    else if (template === 'order') ids = idsOf(part?.tiles ?? bound.tiles);
    else ids = idsOf(template === 'mark' ? bound.items ?? bound.pickable ?? nodes : nodes);
    const repeat = template === 'trace' || (part?.repeat ?? bound.repeat);
    const free = (x) => repeat || !want.some((y) => same(x, y));
    const changed = (n, ...put) => want.toSpliced(n, 1, ...put);
    return {
      extreme: [[], ids, [...ids].reverse(), [...want].reverse(), want.slice(0, 1), [...want, ...want]],
      near: [
        ...want.flatMap((_, n) => [changed(n), ...ids.filter(free).map((id) => changed(n, id))]),
        ...want.slice(1).map((_, n) => want.toSpliced(n, 2, want[n + 1], want[n])),
        ...ids.filter(free).flatMap((id) => [[...want, id], [id, ...want]]),
      ],
    };
  });
  const flags = bound.flags.map((x) => x.id);
  const base = coresOf(bound, accepted).map((entry) => entry.list ?? entry);
  const wrap = (parts, flipped = []) => {
    if (bound.parts === undefined && !flags.length) return parts[0];
    if (!flags.length) return { parts };
    return { parts, flags: Object.fromEntries(flags.map((id) => [id, accepted.flags[id] !== flipped.includes(id)])) };
  };
  const extreme = [
    ...sides.flatMap((side, i) => side.extreme.map((core) => base.with(i, core))),
    ...sides[0].extreme.map((_, k) => sides.map((side, i) => side.extreme[k] ?? base[i])),
  ];
  const near = sides.flatMap((side, i) => side.near.map((core) => base.with(i, core)));
  const out = [...extreme, ...near].map((parts) => wrap(parts));
  if (flags.length) {
    for (const flipped of [...flags.map((id) => [id]), flags]) {
      out.push(...[base, ...extreme, ...near.slice(0, 3)].map((parts) => wrap(parts, flipped)));
    }
  }
  return out;
}

// A wrong answer gets exactly one short, true note through the default judge; a right one gets none.
function checkNotes(family, meta, mod, written, seeded, where) {
  const bad = new Map();
  const shown = new Map();
  const need = (ok, what, c, answer) => {
    if (ok) return;
    bad.set(what, (bad.get(what) ?? new Set()).add(c.id));
    if (!shown.has(what)) shown.set(what, `, answer ${JSON.stringify(answer)}`);
  };
  const path = join(ROOT, 'tests/d/answers', `${family}.json`);
  const samples = existsSync(path) ? readJson(path)?.samples ?? [] : [];

  const run = (c, solved, accepts, answers) => {
    const input = { family: meta, module: { solve: () => solved, accepts }, case: c };
    const bound = views.bindView(meta, c);
    const accepted = [views.expectedFor(meta, c, solved), ...(accepts?.() ?? [])];
    for (const answer of answers) {
      const { correct, notes } = views.judge({ ...input, answer });
      if (correct) {
        need(notes === undefined, 'a right answer gets notes', c, answer);
        continue;
      }
      if (!check(isList(notes) && notes.length === 1 && isText(notes[0]), `${where} ${c.id}`, `a wrong answer gets no single note: ${JSON.stringify(answer)}`)) return;
      need(notes[0].length <= 100, 'a note is over 100 characters', c, answer);
      need(isTrue(notes[0], meta.template, bound, answer, accepted), `the note "${notes[0]}" is not true or not allowed`, c, answer);
    }
  };

  for (const c of written) {
    guard(`${where} ${c.id}`, () => {
      const solved = mod.solve(c);
      const bound = views.bindView(meta, c);
      const expected = views.expectedFor(meta, c, solved);
      const own = mod.accepts ? () => mod.accepts(c) : undefined;
      const listed = meta.template === 'trace' ? null : allAnswers(meta.template, bound);
      const near = tries(meta.template, bound, expected);
      run(c, solved, own, [views.plain(expected), ...(own?.() ?? []), ...near, ...(listed ?? []),
        ...samples.filter((x) => x.case === c.id).map((x) => x.answer)]);
      for (const answer of [undefined, null, 'x', 5, { parts: [] }, { parts: [null] }]) {
        const { notes } = views.judge({ family: meta, module: mod, case: c, answer });
        need(notes === undefined, 'a missing or malformed answer gets notes', c, answer);
      }
      // No family here has a second accepted answer, so one is made up: the wrong one furthest from solve's.
      const distance = (a) => { const t = tally(meta.template, bound, a, expected); return t.out ? -1 : t.rest + t.switches; };
      const far = near.reduce((a, b) => (distance(b) > distance(a) ? b : a));
      const two = () => [...(own?.() ?? []), far];
      run(c, solved, two, [far, ...near, ...tries(meta.template, bound, far)]);
    });
  }
  for (const c of seeded) {
    guard(`${where} ${c.id}`, () => {
      const solved = mod.solve(c);
      const own = mod.accepts ? () => mod.accepts(c) : undefined;
      run(c, solved, own, tries(meta.template, views.bindView(meta, c), views.expectedFor(meta, c, solved)));
    });
  }
  for (const [what, ids] of bad) fail(where, `${what} on ${ids.size} cases, first ${[...ids][0]}${shown.get(what)}`);
}

// Oracle and judge agree, accepts is right and complete, the belief is wrong, extremes and share hold.
function checkCause(family, meta, mod, cases, where, keyed) {
  const bad = new Map(); // kind of failure -> the cases it happens on
  const shown = new Map(); // kind of failure -> one answer it happens on
  const need = (ok, what, c, answer) => {
    if (ok) return;
    bad.set(what, (bad.get(what) ?? new Set()).add(c.id));
    if (answer !== undefined && !shown.has(what)) shown.set(what, `, answer ${JSON.stringify(answer)}`);
  };
  const asked = [];
  const plans = [];
  cases.forEach((c, index) => guard(`${where} ${c.id}`, () => {
    const { answer, belief, extremes } = mod.solve(c);
    if (belief?.answer === undefined || !isList(extremes)) throw new Error('solve must give belief.answer and extremes');
    const accepted = mod.accepts?.(c) ?? [];
    const bound = views && meta?.view ? views.bindView(meta, c) : null;
    const all = bound ? allAnswers(meta.template, bound) : null;
    const answers = [answer, belief.answer, ...accepted, ...extremes, ...(all ?? [])];
    plans.push({ c, accepted, extremes, bound, all, answers, from: asked.length });
    for (const a of answers) asked.push({ case: index, answer: a });
  }));
  const oracle = runOracle(family, cases, asked);

  const alwaysRight = []; // per extreme: right in every case so far
  for (const { c, accepted, extremes, bound, all, answers, from } of plans) {
    guard(`${where} ${c.id}`, () => {
      const verdicts = answers.map((a) => mod.judge(c, a).correct);
      if (oracle) need(verdicts.every((v, i) => v === oracle.verdicts[from + i]), 'judge differs from the oracle', c);
      const [byAnswer, byBelief, ...rest] = verdicts;
      const byAccepts = rest.splice(0, accepted.length);
      const byExtremes = rest.splice(0, extremes.length);
      need(byAnswer, 'the answer of solve is not right', c);
      need(accepted.length > 0 && byAccepts.every(Boolean), 'accepts is empty or holds a wrong answer', c);
      need(!byBelief, 'the belief answer is right', c);
      need(extremes.length >= 2 && !byExtremes.every(Boolean), 'fewer than 2 extremes, or all of them right', c);
      byExtremes.forEach((v, i) => { alwaysRight[i] = (alwaysRight[i] ?? true) && v; });
      need(MALFORMED.every((a) => mod.judge(c, a).correct === false), 'judge takes a malformed answer', c);
      // A cause step's ruling says what the answer caused.
      if (family.endsWith('-cause')) {
        need([...accepted, answers[1]].every((a) => {
          const { notes } = mod.judge(c, a);
          return isList(notes) && notes.length >= 1 && notes.length <= 2 && notes.every((n) => isText(n) && n.length <= 90);
        }), 'judge notes are not 1 or 2 texts of at most 90 characters', c);
      }
      // Written cases try every answer; seeds the accepted, tempting and extreme ones.
      if (family.endsWith('-cause') && mod.replay) checkReplay(family, mod, c, keyed ? answers : answers.slice(0, verdicts.length - rest.length), need);
      if (!all) return;
      const right = all.filter((_, i) => rest[i]); // what is left of the verdicts is all
      need(right.length > 0 && right.length * 3 <= all.length, 'no possible answer is right, or over a third are', c);
      const spell = spelling(meta.template, bound);
      const listed = new Set(accepted.map(spell));
      need(right.length <= 50 ? right.every((a) => listed.has(spell(a))) : listed.size >= 3, 'accepts misses right answers', c);
    });
  }
  if (keyed) alwaysRight.forEach((always, i) => check(!always, where, `extreme ${i + 1} passes every case`));
  for (const [what, ids] of bad) fail(where, `${what} on ${ids.size} cases, first ${[...ids][0]}${shown.get(what) ?? ''}`);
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
    check(isText(meta.levels), rel(metaPath), 'no levels');
    check(isObject(meta.view) && Object.keys(meta.view).length > 0, rel(metaPath), 'no view');
    checkRules(meta.rules, rel(metaPath));
  }

  const cases = casesFile?.cases ?? [];
  count.cases += cases.length;
  if (casesFile) {
    check(casesFile.family === family, `${where}/cases.json`, `family is ${casesFile.family}`);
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

  const oracle = casesFile ? runOracle(family, cases)?.answers : null;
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
  const causes = typeof mod?.judge === 'function';
  const needed = causes ? 6 : 8;
  if (casesFile) check(cases.length >= needed, `${where}/cases.json`, `${cases.length} cases, at least ${needed} needed`);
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

  if (causes) checkCause(family, meta, mod, cases, where, true);

  // Level 0 is a retry; level 1 is a reopened station, on half as many seeds.
  const generated = [];
  for (const level of [0, 1]) {
    const label = level ? `${where} level 1` : where;
    const seeded = [];
    const distinct = new Set();
    for (let seed = 0; seed < (level ? Math.ceil(SEEDS / 2) : SEEDS); seed++) {
      const at = `${label} seed ${seed}`;
      const c = guard(at, () => {
        const made = level ? mod.generate(seed, family, level) : mod.generate(seed);
        check(same(made, mod.generate(seed, family, level)), at, 'generate is not repeatable, or the tag changes the case');
        check(made.id === `${family}-seed-${seed}`, at, `id is ${made.id}`);
        check(made.tag === family, at, `tag is ${made.tag}`);
        return made;
      });
      if (!c) break;
      seeded.push(c);
      generated.push(c);
      const { id, note, ask, ...inputs } = c;
      distinct.add(JSON.stringify(canon(inputs)));
    }
    count.seeds += seeded.length;
    if (!level) {
      const fixedPool = /fixed/i.test(meta?.replay ?? '');
      const varied = Math.ceil((fixedPool ? 20 : 60) * Math.min(SEEDS, 200) / 200);
      check(distinct.size >= varied, where, `${distinct.size} distinct generated cases, ${varied} needed${fixedPool ? '' : ' (20 if replay says the set of facts is "fixed")'}`);
    }

    const answers = seeded.length ? runOracle(family, seeded)?.answers : null;
    // One line per kind of failure is enough over hundreds of seeds.
    let differs = 0;
    let first = '';
    let viewOk = Boolean(views && meta);
    for (const c of seeded) {
      guard(`${label} ${c.id}`, () => {
        const solved = mod.solve(c);
        if (answers && !same({ id: c.id, ...solved }, answers.get(c.id))) { differs++; first ||= c.id; }
        if (!viewOk) return;
        const before = failures;
        viewOk = false; // stays false if the view throws
        checkView(meta, mod, c, solved, `${label} ${c.id}`);
        viewOk = failures === before;
      });
    }
    check(differs === 0, label, `solve differs from the oracle on ${differs} seeds, first ${first}`);
    if (causes) checkCause(family, meta, mod, seeded, label, false);
  }
  if (!causes && views && meta) checkNotes(family, meta, mod, cases, generated, where);
}

const families = args.family ? args.family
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
