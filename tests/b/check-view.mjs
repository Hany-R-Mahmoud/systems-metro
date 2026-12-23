// node tests/b/check-view.mjs <family folder | station file>   (docs/template-views.md section 7)
// A family folder holds family.json and cases.json, plus solve.js or expected.json. One line per problem, exit 1 if any.
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bindView, expectedFor, plain } from '../../systems-metro/game/src/play/answer.js';

const TEMPLATES = {
  order: ['tiles', 'repeat', 'parts'],
  trace: ['start', 'parts'],
  place: ['tiles'],
  connect: ['directed', 'max'],
  sort: ['bins', 'items', 'parts'],
  mark: ['items', 'pickable', 'max', 'parts'],
  dial: ['dials'],
};
const COMMON = ['ask', 'facts', 'strips', 'diagram', 'flags', 'expect'];
const PIECES = 'client dns cdn balancer gateway service cache database replica queue worker store search lock clock monitor zone'.split(' ');

const isList = Array.isArray;
const isMap = (v) => v !== null && typeof v === 'object' && !isList(v);

/** Ids, labels and pieces of one list. */
function things(say, list, what, { label = 18, needLabel = true } = {}) {
  const seen = new Set();
  for (const x of isList(list) ? list : []) {
    const id = String(x.id);
    if (!/^[A-Za-z0-9-]+$/.test(id)) say(`${what} id "${id}": letters, digits and hyphens only`);
    if (seen.has(id)) say(`${what} id "${id}" is used twice`);
    seen.add(id);
    if (x.label === undefined || x.label === '') { if (needLabel) say(`${what} "${id}" has no label`); }
    else if (String(x.label).length > label) say(`${what} "${id}" label "${x.label}" is over ${label} characters`);
    if (x.piece !== undefined && !PIECES.includes(x.piece)) say(`${what} "${id}": unknown piece "${x.piece}"`);
  }
  return [...seen];
}

function count(say, list, min, max, what) {
  if (!isList(list)) say(`${what} must be a list`);
  else if (list.length < min || list.length > max) say(`${what}: ${list.length}, allowed ${min} to ${max}`);
}

/** @returns {{ nodes: string[], links: object[] }} */
function checkDiagram(say, d) {
  count(say, d.nodes, 1, 9, 'diagram nodes');
  const list = isList(d.nodes) ? d.nodes : [];
  const nodes = things(say, list, 'node', { needLabel: false });
  for (const n of list) {
    if (n.slot && n.piece) say(`slot "${n.id}" must have no piece`);
    if (!n.slot && !n.piece) say(`node "${n.id}" needs a piece`);
    if (!n.slot && (n.label === undefined || n.label === '')) say(`node "${n.id}" has no label`);
    if (list.length > 6 && String(n.label ?? '').length > 12) say(`node "${n.id}" label is over 12 characters on a diagram of more than 6 nodes`);
    if (n.tag !== undefined && String(n.tag).length > 10) say(`node "${n.id}" tag is over 10 characters`);
  }
  const at = list.filter((n) => n.at !== undefined).length;
  if (at && at !== list.length) say('give "at" to every node or to none');
  const links = d.chain ? list.slice(1).map((n, i) => ({ from: list[i].id, to: n.id })).concat(d.links ?? []) : d.links ?? [];
  for (const l of links) for (const end of [l.from, l.to]) if (!nodes.includes(end)) say(`link to unknown node "${end}"`);
  for (const z of d.zones ?? []) for (const n of z.nodes) if (!nodes.includes(n)) say(`zone "${z.id}" names unknown node "${n}"`);
  return { nodes, links };
}

function problemsFor(family, c, keys) {
  const out = [];
  const say = (msg) => out.push(msg);
  const { template } = family;
  const bound = bindView(family, c);

  if (typeof bound.ask !== 'string' || !bound.ask) say('ask must be text');
  else if (bound.ask.length > 110) say(`ask is ${bound.ask.length} characters, over 110`);
  count(say, bound.facts, 0, 6, 'facts');
  for (const f of bound.facts) if (f.label === undefined || f.value === undefined) say('each fact needs label and value');
  count(say, bound.strips, 0, 2, 'strips');
  for (const s of bound.strips) count(say, s.items, 1, 12, `strip "${s.label}" items`);
  count(say, bound.flags, 0, 3, 'flags');
  const flagIds = things(say, bound.flags, 'flag', { label: Infinity });
  if (bound.parts !== undefined) count(say, bound.parts, 1, 6, 'parts');
  if (bound.facts.length > 3 && bound.strips.length > 1 && (bound.parts?.length ?? 0) > 3) {
    say('phone fit: at most two of facts over 3, strips over 1 and parts over 3');
  }

  let nodes = [];
  let links = [];
  const d = bound.diagram;
  if (d) ({ nodes, links } = checkDiagram(say, d));
  else if (['trace', 'place', 'connect'].includes(template)) say(`${template} needs a diagram`);

  // per part: the ids its answer may use
  const pools = (bound.parts ?? [{}]).map((part) => {
    if (template === 'order') {
      const list = part.tiles ?? bound.tiles;
      count(say, list, 3, 8, 'tiles');
      return things(say, list, 'tile');
    }
    if (template === 'sort') {
      const list = part.items ?? bound.items;
      count(say, list, 3, 8, 'items');
      return things(say, list, 'item');
    }
    return [];
  });

  let tiles = [];
  let bins = [];
  let marks = [];
  if (template === 'place') {
    count(say, bound.tiles, 2, 8, 'tiles');
    tiles = things(say, bound.tiles, 'tile');
  }
  if (template === 'sort') {
    count(say, bound.bins, 2, 5, 'bins');
    bins = things(say, bound.bins, 'bin', { label: 24 });
  }
  if (template === 'mark') {
    if (bound.items) {
      count(say, bound.items, 1, 12, 'items');
      marks = things(say, bound.items, 'item');
    } else if (d) {
      for (const id of bound.pickable ?? []) if (!nodes.includes(id)) say(`pickable names unknown node "${id}"`);
      marks = bound.pickable ?? nodes;
    } else say('mark needs items or a diagram');
  }
  if (template === 'trace') {
    for (const part of bound.parts ?? [bound]) {
      if (!nodes.includes(part.start ?? bound.start)) say(`start "${part.start ?? bound.start}" is not a node`);
    }
  }
  if (template === 'dial') {
    count(say, bound.dials, 1, 6, 'dials');
    things(say, bound.dials, 'dial', { label: 24 });
    for (const dial of bound.dials ?? []) {
      if (!(dial.min < dial.max)) say(`dial "${dial.id}": min must be under max`);
      if (dial.decimals === undefined) continue;
      if (!(Number.isInteger(dial.decimals) && dial.decimals >= 1 && dial.decimals <= 6)) say(`dial "${dial.id}": decimals 1 to 6`);
      else if (String(Math.trunc(Math.max(Math.abs(dial.min), Math.abs(dial.max)))).length + dial.decimals > 7) say(`dial "${dial.id}": over 7 digits`);
    }
  }

  // every accepted key, in the shape the template returns
  const wrapped = bound.parts !== undefined || flagIds.length > 0;
  for (const { name, key } of keys) {
    const expected = plain(key);
    let cores = [expected];
    if (wrapped) {
      if (!isList(expected?.parts)) { say(`${name} needs { "parts": [...] } because the view has parts or flags`); continue; }
      cores = expected.parts;
      if (cores.length !== (bound.parts?.length ?? 1)) say(`${name} has ${cores.length} parts, the view has ${bound.parts?.length ?? 1}`);
      for (const id of flagIds) if (typeof expected.flags?.[id] !== 'boolean') say(`${name}.flags.${id} must be true or false`);
      for (const id of Object.keys(expected.flags ?? {})) if (!flagIds.includes(id)) say(`${name}.flags names unknown flag "${id}"`);
    }

    cores.forEach((core, i) => {
      const part = bound.parts?.[i];
      const where = bound.parts ? `${name} part ${i + 1}` : name;
      const known = (list, ids, what) => { for (const x of list) if (!ids.includes(x)) say(`${where}: unknown ${what} "${x}"`); };
      if (['order', 'trace', 'mark', 'connect'].includes(template)) {
        if (!isList(core)) return say(`${where} must be a list`);
      } else if (!isMap(core)) return say(`${where} must be a map`);

      if (template === 'order') {
        known(core, pools[i] ?? [], 'tile');
        if (!bound.repeat && new Set(core).size !== core.length) say(`${where} repeats a tile but repeat is not true`);
      } else if (template === 'trace') {
        known(core, nodes, 'node');
        const start = part?.start ?? bound.start;
        if (core[0] !== start) say(`${where} must begin at "${start}"`);
        for (let k = 1; k < core.length; k += 1) {
          const [a, b] = [core[k - 1], core[k]];
          if (!links.some((l) => (l.from === a && l.to === b) || (!l.oneWay && l.from === b && l.to === a))) say(`${where}: no way from "${a}" to "${b}"`);
        }
      } else if (template === 'mark') {
        known(core, marks, 'item');
        if (!part?.repeat && new Set(core).size !== core.length) say(`${where} repeats an item`);
        const max = part?.max ?? bound.max;
        if (max !== undefined && core.length > max) say(`${where} has ${core.length} marks, max is ${max}`);
      } else if (template === 'connect') {
        for (const pair of core) {
          if (!isList(pair) || pair.length !== 2) say(`${where}: each link is [from, to]`);
          else known(pair, nodes, 'node');
        }
        if (bound.max !== undefined && core.length > bound.max) say(`${where} has ${core.length} links, max is ${bound.max}`);
      } else if (template === 'place') {
        const slots = (d?.nodes ?? []).filter((n) => n.slot).map((n) => n.id);
        known(Object.keys(core), slots, 'slot');
        for (const s of slots) if (!(s in core)) say(`${where}: slot "${s}" is not filled`);
        known(Object.values(core), tiles, 'tile');
        for (const t of bound.tiles ?? []) if (Object.values(core).filter((v) => v === t.id).length > t.count) say(`${where} uses tile "${t.id}" more than ${t.count} times`);
      } else if (template === 'sort') {
        known(Object.keys(core), pools[i] ?? [], 'item');
        for (const id of pools[i] ?? []) if (!(id in core)) say(`${where}: item "${id}" has no bin`);
        known(Object.values(core), bins, 'bin');
      } else {
        const dials = bound.dials ?? [];
        known(Object.keys(core), dials.map((x) => x.id), 'dial');
        for (const dial of dials) {
          const v = core[dial.id];
          const good = dial.decimals
            ? typeof v === 'string' && new RegExp(`^-?\\d+\\.\\d{${dial.decimals}}$`).test(v)
            : Number.isInteger(v);
          if (!good) say(`${where}.${dial.id} must be ${dial.decimals ? `a string with ${dial.decimals} decimals ($round)` : 'a whole number'}, got ${JSON.stringify(v)}`);
          else if (Number(v) < dial.min || Number(v) > dial.max) say(`${where}.${dial.id} ${v} is outside ${dial.min} to ${dial.max}`);
          else if (Number(v) === Number(dial.start)) say(`${where}.${dial.id}: the start value is already the answer`);
        }
      }
      return undefined;
    });
  }
  return out;
}

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));

/** A station file: only its card diagram. */
async function checkStation(file) {
  const out = [];
  const diagram = (await readJson(file)).card?.diagram;
  if (!diagram) return ['card.diagram is missing'];
  checkDiagram((msg) => out.push(`card: ${msg}`), diagram);
  return out;
}

/** @returns {Promise<string[]>} one line per problem */
export async function checkView(path) {
  if ((await stat(path)).isFile()) return checkStation(path);
  const family = await readJson(join(path, 'family.json'));
  if (family.template === 'build') return []; // lead C's template reads its own view
  const allowed = TEMPLATES[family.template];
  if (!allowed) return [`family.json: unknown template "${family.template}"`];
  if (!isMap(family.view)) return ['family.json: view is missing'];
  const out = Object.keys(family.view)
    .filter((k) => !COMMON.includes(k) && !allowed.includes(k))
    .map((k) => `view.${k} is not a field of ${family.template}`);

  const { cases } = await readJson(join(path, 'cases.json'));
  const solver = resolve(path, 'solve.js');
  const module = existsSync(solver) ? await import(pathToFileURL(solver)) : null;
  const answers = module?.solve ? null : (await readJson(join(path, 'expected.json'))).answers;
  for (const c of cases) {
    try {
      const keys = [];
      // a module with its own judge() needs no key in the template's shape
      if (!module?.judge) {
        let solved = module?.solve?.(structuredClone(c));
        if (!module?.solve) {
          const entry = answers.find((a) => a.id === c.id);
          if (!entry) throw new Error('no expected answer');
          const { id, ...rest } = entry;
          solved = rest;
        }
        keys.push({ name: 'expect', key: expectedFor(family, c, solved) });
        (module?.accepts?.(structuredClone(c)) ?? []).forEach((key, i) => keys.push({ name: `accepts ${i + 1}`, key }));
      }
      for (const msg of problemsFor(family, c, keys)) out.push(`${c.id}: ${msg}`);
    } catch (err) {
      out.push(`${c.id}: ${err.message}`);
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) {
    console.error('usage: node check-view.mjs <family folder | station file>');
    process.exit(1);
  }
  const problems = await checkView(process.argv[2]).catch((err) => [err.message]);
  for (const line of problems) console.log(line);
  process.exitCode = problems.length ? 1 : 0;
}
