// Binds a family's view to a case and judges an answer (docs/template-views.md sections 1, 3, 4 and 5). Pure, no DOM.
import { bind } from './bind.js';
import { wrongNote } from './notes.js';

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function templateOf(family) {
  if (!family?.template) throw new Error(`family ${family?.family ?? '?'}: template is required`);
  return family.template;
}

/** Everything in `family.view` except `expect`, with defaults applied. */
export function bindView(family, c) {
  const { expect, ...rest } = family.view;
  const out = bind({ ask: '$.ask', ...rest }, { case: c, family: family.family });
  out.facts ??= [];
  out.strips ??= [];
  out.flags = (out.flags ?? []).map((f) => ({ start: false, ...f }));
  const tiles = (list) => list.map((t) => ({ count: 1, ...t, id: t.id ?? t.piece }));
  if (out.tiles) out.tiles = tiles(out.tiles);
  for (const part of out.parts ?? []) if (part.tiles) part.tiles = tiles(part.tiles);
  if (out.tiles || out.parts?.some((p) => p.tiles)) out.repeat ??= false;
  if (out.diagram) out.directed ??= true;
  if (out.dials) out.dials = out.dials.map((d) => ({ start: d.min, ...(d.decimals ? {} : { step: 1 }), ...d }));
  return out;
}

/** The bound `expect`; `{ list, orderMatters }` wrappers are kept. */
export function expectedFor(family, c, solved) {
  return bind(family.view.expect ?? '$solved.answer', { case: c, solved, family: family.family, path: 'view.expect' });
}

const isWrapper = (v) => isObject(v) && Array.isArray(v.list) && Object.keys(v).every((k) => k === 'list' || k === 'orderMatters');

/** `expected` in the player's answer shape: `{ list }` wrappers removed. */
export function plain(expected) {
  if (isWrapper(expected)) return plain(expected.list);
  if (Array.isArray(expected)) return expected.map(plain);
  if (isObject(expected)) return Object.fromEntries(Object.entries(expected).map(([k, v]) => [k, plain(v)]));
  return expected;
}

const NUMBER = /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/;

function sameNumber(a, e) {
  if (!NUMBER.test(String(a)) || !NUMBER.test(String(e))) return false;
  if (Number.isInteger(e) && typeof a === 'number') return a === e;
  return Math.abs(Number(a) - Number(e)) <= 1e-9;
}

function sameMap(a, e, same) {
  if (!isObject(a) || !isObject(e)) return false;
  const keys = Object.keys(e);
  return Object.keys(a).length === keys.length && keys.every((k) => Object.hasOwn(a, k) && same(a[k], e[k]));
}

// without order, lists compare as multisets
function sameList(a, e, ordered) {
  if (!Array.isArray(a) || !Array.isArray(e) || a.length !== e.length) return false;
  const keys = (list) => (ordered ? list.map((x) => JSON.stringify(x)) : list.map((x) => JSON.stringify(x)).sort());
  const want = keys(e);
  return keys(a).every((x, i) => x === want[i]);
}

function sameCore(template, view, part, answer, expected) {
  const wrapped = isWrapper(expected);
  const want = wrapped ? expected.list : expected;
  const given = isWrapper(answer) ? answer.list : answer;
  const override = wrapped ? expected.orderMatters : undefined;
  switch (template) {
    case 'order':
    case 'trace':
      return sameList(given, want, override ?? true);
    case 'mark':
      return sameList(given, want, override ?? part?.ordered === true);
    case 'connect': {
      const ends = (list) => (view.directed === false && Array.isArray(list) ? list.map((p) => (Array.isArray(p) ? [...p].sort() : p)) : list);
      return sameList(ends(given), ends(plain(want)), false);
    }
    case 'place':
    case 'sort':
      return sameMap(given, want, (a, e) => a === e);
    case 'dial':
      return sameMap(given, want, sameNumber);
    default:
      throw new Error(`unknown template ${template}`);
  }
}

/** @returns {{ correct: boolean, parts: boolean[], flags: Record<string, boolean> }} */
export function sameAnswer(family, c, answer, expected) {
  const template = templateOf(family);
  const view = bindView(family, c);
  const flagIds = view.flags.map((f) => f.id);
  const wrapped = view.parts !== undefined || flagIds.length > 0;
  const want = wrapped ? expected?.parts : [expected];
  if (!Array.isArray(want)) throw new Error('view.expect: a view with parts or flags needs { "parts": [...] }');
  const given = wrapped ? answer?.parts : [answer];
  const parts = want.map((e, i) => sameCore(template, view, view.parts?.[i], given?.[i], e));
  const flags = {};
  for (const id of flagIds) {
    if (typeof expected.flags?.[id] !== 'boolean') throw new Error(`view.expect.flags.${id}: needs true or false`);
    flags[id] = answer?.flags?.[id] === expected.flags[id];
  }
  const correct = given?.length === want.length && parts.every(Boolean) && Object.values(flags).every(Boolean);
  return { correct, parts, flags };
}

/** The rules a ruling shows, in order: on wrong `dial` numbers the rules those dials name (`rule`) come first. */
export function rulesFor(family, c, answer, result) {
  const rules = c.rules ?? family.rules ?? [];
  if (result.correct || templateOf(family) !== 'dial') return rules;
  const given = answer?.parts?.[0] ?? answer;
  const want = plain(result.expected?.parts?.[0] ?? result.expected);
  const missed = bindView(family, c).dials.filter((d) => d.rule && !sameNumber(given?.[d.id], want?.[d.id])).map((d) => d.rule);
  return [...new Set([...missed, ...rules])];
}

/**
 * @param {{ family: object, module: { solve?: Function, judge?: Function, accepts?: Function }, case: object, answer: unknown }} input
 *   `family` is the parsed family.json, `module` its solve.js.
 * @returns {{ correct: boolean, expected: any, parts: boolean[], flags: Record<string, boolean>, notes?: string[] }}
 *   `notes` only on a wrong answer: one sentence from `notes.js`.
 */
export function judge({ family, module, case: c, answer }) {
  templateOf(family);
  if (module.judge) return module.judge(c, answer);
  const expected = expectedFor(family, c, module.solve(c));
  const result = sameAnswer(family, c, answer, expected);
  if (result.correct) return { ...result, expected };
  const others = module.accepts?.(c) ?? [];
  for (const entry of others) {
    const other = sameAnswer(family, c, answer, entry);
    if (other.correct) return { ...other, expected: entry };
  }
  const note = wrongNote(family.template, bindView(family, c), answer, [expected, ...others]);
  return note ? { ...result, expected, notes: [note] } : { ...result, expected };
}
