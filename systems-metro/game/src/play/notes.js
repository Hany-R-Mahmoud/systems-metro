// The one sentence for a wrong answer of a call step: how many mistakes, never which (contract amendment 8). Pure, no DOM.
import { addStrings, text } from './strings.js';

addStrings({
  'note.sort.one': '{n} of {total} is in the wrong group',
  'note.sort.many': '{n} of {total} are in the wrong group',
  'note.out.one': '{n} of {total} is not in the right group',
  'note.out.many': '{n} of {total} are not in the right group',
  'note.place.one': '{n} of {total} places holds the wrong piece',
  'note.place.many': '{n} of {total} places hold the wrong piece',
  'note.order.one': '{n} of {total} places holds the wrong step',
  'note.order.many': '{n} of {total} places hold the wrong step',
  'note.places.one': '{n} of {total} places is wrong',
  'note.places.many': '{n} of {total} places are wrong',
  'note.trace.one': '{n} of {total} stops on your route is wrong',
  'note.trace.many': '{n} of {total} stops on your route are wrong',
  'note.stops.one': '{n} of {total} stops is wrong',
  'note.stops.many': '{n} of {total} stops are wrong',
  // a different length than the accepted answer: the length apart from what is wrong in it
  'note.order.name.one': 'Your order is',
  'note.order.name.many': 'Your lists are',
  'note.trace.name.one': 'Your route is',
  'note.trace.name.many': 'Your routes are',
  'note.order.count.one': '{n} step',
  'note.order.count.many': '{n} steps',
  'note.trace.count.one': '{n} stop',
  'note.trace.count.many': '{n} stops',
  'note.short': '{name} {short} short',
  'note.long': '{name} {long} too long',
  'note.shortlong': '{name} {short} short and {long} too long',
  // "out of place", not "wrong": one skipped stop shifts all that follow
  'note.off.yours.one': '{rest}, and {n} of your {placed} is out of place',
  'note.off.yours.many': '{rest}, and {n} of your {placed} are out of place',
  'note.off.order.only': '{rest}, and your one step is out of place',
  'note.off.trace.only': '{rest}, and your one stop is out of place',
  'note.off.other.one': '{rest}, and {n} of the rest is out of place',
  'note.off.other.many': '{rest}, and {n} of the rest are out of place',
  'note.moved': 'Your picks are in the wrong order',
  'note.missed.one': 'You missed {n}',
  'note.missed.many': 'You missed {n}',
  'note.extra.one': 'You picked {n} that does not belong',
  'note.extra.many': 'You picked {n} that do not belong',
  'note.both.one': 'You missed {missed} and picked {n} that does not belong',
  'note.both.many': 'You missed {missed} and picked {n} that do not belong',
  // where a card may be picked more than once: it belongs, but its count is off
  'note.picked': 'You picked {list}',
  'note.missedpicked': 'You missed {missed} and picked {list}',
  'note.missedmore': 'You missed {missed}, and picked {list}',
  'note.and': '{list} and {last}',
  'note.stray.one': '{n} that does not belong',
  'note.stray.many': '{n} that do not belong',
  'note.often.one': '{n} card too often',
  'note.often.many': '{n} cards too often',
  'note.seldom.one': '{n} card not often enough',
  'note.seldom.many': '{n} cards not often enough',
  'note.line.one': '{n} line',
  'note.line.many': '{n} lines',
  'note.undrawn': 'You missed {lines}',
  'note.drawn.one': 'You drew {lines} that does not belong',
  'note.drawn.many': 'You drew {lines} that do not belong',
  'note.lines.one': 'You missed {lines} and drew {n} that does not belong',
  'note.lines.many': 'You missed {lines} and drew {n} that do not belong',
  'note.high': 'Your number is too high',
  'note.low': 'Your number is too low',
  'note.off': 'Your number is wrong',
  'note.some.one': '{n} of the {total} numbers is wrong',
  'note.some.many': '{n} of the {total} numbers are wrong',
  'note.pair': 'Both numbers are wrong',
  'note.all': 'All {total} numbers are wrong',
  'note.switch': 'The switch is wrong',
  'note.switches.one': '{n} of {total} switches is wrong',
  'note.switches.many': '{n} of {total} switches are wrong',
  // `so.` follows a sentence that already says "wrong", `also.` any other
  'note.so.switch': '{rest}, and so is the switch',
  'note.so.switches.one': '{rest}, and so is {n} of {total} switches',
  'note.so.switches.many': '{rest}, and so are {n} of {total} switches',
  'note.also.switch': '{rest}, and the switch is wrong',
  'note.also.switches.one': '{rest}, and {n} of {total} switches is wrong',
  'note.also.switches.many': '{rest}, and {n} of {total} switches are wrong',
  ...Object.fromEntries('one two three four five six seven eight nine ten eleven twelve'.split(' ').map((w, i) => [`note.number.${i + 1}`, w])),
});

const many = (key, n, vars) => text(`${key}.${n === 1 ? 'one' : 'many'}`, { n, ...vars });
const capital = (s) => s[0].toUpperCase() + s.slice(1);
const word = (n) => text(`note.number.${n}`); // shortcut: words up to twelve, add more when a view has more dials
const isMap = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isId = (v) => typeof v === 'string';
const isNumber = (v) => (typeof v === 'number' || (isId(v) && v.trim() !== '')) && Number.isFinite(Number(v));
const isPair = (v) => Array.isArray(v) && v.length === 2 && v.every(isId);
const wrapped = (view) => view.parts !== undefined || view.flags.length > 0;

/** The mistakes of `answer` against one accepted answer; null when the answer is missing or malformed. */
function compare(template, view, answer, expected) {
  const want = wrapped(view) ? expected.parts : [expected];
  const given = wrapped(view) ? answer?.parts : [answer];
  if (!Array.isArray(given) || given.length !== want.length) return null;
  if (view.flags.some((f) => typeof answer.flags?.[f.id] !== 'boolean')) return null;
  const sum = { wrong: 0, loose: 0, total: 0, missed: 0, extra: 0, moved: false, out: false, often: 0, seldom: 0, stray: 0, unseen: 0, short: 0, long: 0, placed: 0, off: 0 };
  sum.switches = view.flags.filter((f) => answer.flags[f.id] !== expected.flags[f.id]).length;
  for (const [i, entry] of want.entries()) {
    const right = entry?.list ?? entry;
    const mine = given[i];
    if (template === 'dial' || template === 'sort' || template === 'place') {
      const keys = Object.keys(right);
      if (!isMap(mine)) return null;
      if (template === 'dial') {
        if (!keys.every((k) => isNumber(mine[k]))) return null;
        sum.wrong += keys.filter((k) => Math.abs(Number(mine[k]) - Number(right[k])) > 1e-9).length;
      } else {
        if (!Object.entries(mine).every(([k, v]) => Object.hasOwn(right, k) && isId(v))) return null;
        sum.wrong += keys.filter((k) => mine[k] !== right[k]).length;
        sum.out ||= keys.some((k) => !Object.hasOwn(mine, k));
      }
      sum.total += keys.length;
      continue;
    }
    if (!Array.isArray(mine) || !mine.every(template === 'connect' ? isPair : isId)) return null;
    const spell = (x) => JSON.stringify(template === 'connect' && view.directed === false ? [...x].sort() : x);
    const left = right.map(spell);
    let extra = 0;
    for (const x of mine.map(spell)) {
      if (left.includes(x)) left.splice(left.indexOf(x), 1);
      else extra++;
    }
    const missed = left.length;
    const ordered = entry?.orderMatters ?? (template === 'mark' ? view.parts?.[i]?.ordered === true : template !== 'connect');
    const length = Math.max(mine.length, right.length);
    const misplaced = ordered ? Array.from({ length }, (_, n) => spell(mine[n] ?? null) !== spell(right[n] ?? null)).filter(Boolean).length : 0;
    sum.total += length;
    if (template === 'order' || template === 'trace') {
      const shared = Math.min(mine.length, right.length);
      sum.short += right.length - shared;
      sum.long += mine.length - shared;
      sum.placed += shared;
      sum.off += (ordered ? misplaced : Math.max(missed, extra)) - (length - shared);
      if (ordered) {
        sum.wrong += misplaced;
        continue;
      }
      sum.loose += Math.max(missed, extra);
    }
    if (template === 'mark' && (view.parts?.[i]?.repeat ?? view.repeat)) {
      const [picked, due] = [mine.map(spell), right.map(spell)];
      const times = (list, x) => list.filter((y) => y === x).length;
      for (const x of new Set([...picked, ...due])) {
        const [n, m] = [times(picked, x), times(due, x)];
        if (!m) sum.stray += n;
        else if (!n) sum.unseen += m;
        else if (n > m) sum.often += 1;
        else if (n < m) sum.seldom += 1;
      }
    }
    sum.missed += missed;
    sum.extra += extra;
    sum.moved ||= misplaced > 0 && missed + extra === 0;
  }
  let mistakes = sum.wrong;
  if (template === 'mark') mistakes = sum.missed + sum.extra || Number(sum.moved);
  if (template === 'connect') mistakes = sum.missed + sum.extra;
  if (template === 'order' || template === 'trace') mistakes = sum.wrong ? sum.wrong + sum.loose : sum.missed + sum.extra;
  return { ...sum, mistakes: mistakes + sum.switches };
}

// "You missed 1 and picked 2 ...", or one half of it
function picks({ missed, extra }, [first, second, both]) {
  if (missed && extra) return many(both, extra, { missed });
  if (missed) return many(first, missed);
  return extra ? many(second, extra) : null;
}

// "You missed 1 and picked 1 card too often"
function counts({ unseen, stray, often, seldom }) {
  const list = [['note.stray', stray], ['note.often', often], ['note.seldom', seldom]].filter(([, n]) => n).map(([key, n]) => many(key, n));
  const last = list.pop();
  const vars = { missed: unseen, list: list.length ? text('note.and', { list: list.join(', '), last }) : last };
  return text(!unseen ? 'note.picked' : list.length ? 'note.missedmore' : 'note.missedpicked', vars);
}

function lines({ missed, extra }) {
  const count = (n) => many('note.line', n);
  if (missed && extra) return many('note.lines', extra, { lines: count(missed) });
  if (missed) return text('note.undrawn', { lines: count(missed) });
  return extra ? many('note.drawn', extra, { lines: count(extra) }) : null;
}

function numbers(view, answer, best, accepted) {
  const { wrong, total } = best;
  if (!wrong) return null;
  if (total === 1) {
    const only = (a) => Number(Object.values(wrapped(view) ? a.parts[0] : a)[0]);
    const mine = only(answer);
    const values = accepted.map(only);
    if (values.every((v) => mine > v)) return text('note.high');
    return text(values.every((v) => mine < v) ? 'note.low' : 'note.off');
  }
  if (wrong < total) return capital(many('note.some', wrong, { n: word(wrong), total: word(total) }));
  return text(total === 2 ? 'note.pair' : 'note.all', { total: word(total) });
}

// "Your route is 4 stops short, and 1 of your 3 stops is out of place"
function lengths(template, view, { short, long, placed, off }) {
  const count = (n) => many(`note.${template}.count`, n);
  const name = many(`note.${template}.name`, view.parts?.length ?? 1);
  const rest = text(short && long ? 'note.shortlong' : short ? 'note.short' : 'note.long', { name, short: count(short), long: count(long) });
  if (!off || (short && long)) return rest; // one list short and another too long says enough
  if (long) return many('note.off.other', off, { rest });
  return placed === 1 ? text(`note.off.${template}.only`, { rest }) : many('note.off.yours', off, { rest, placed: count(placed) });
}

function sentence(template, view, answer, best, accepted) {
  const { wrong, total } = best;
  const of = (key) => (wrong ? many(key, wrong, { total }) : null);
  switch (template) {
    case 'dial': return numbers(view, answer, best, accepted);
    case 'sort': return of(best.out ? 'note.out' : 'note.sort');
    case 'place': return of(best.out ? 'note.places' : 'note.place');
    case 'connect': return lines(best);
    case 'mark':
      if (best.often || best.seldom) return counts(best);
      return picks(best, ['note.missed', 'note.extra', 'note.both']) ?? (best.moved ? text('note.moved') : null);
    default: { // order, trace
      if (!wrong) return picks(best, ['note.missed', 'note.extra', 'note.both']);
      if (best.short || best.long) return lengths(template, view, best);
      const plain = !best.loose;
      const key = template === 'order' ? (plain ? 'note.order' : 'note.places') : (plain ? 'note.trace' : 'note.stops');
      return many(key, wrong + best.loose, { total });
    }
  }
}

/**
 * Counts against the closest of the accepted answers, the first on a tie.
 * @returns {string | null} null for a missing or malformed answer
 */
export function wrongNote(template, view, answer, accepted) {
  const all = accepted.map((expected) => compare(template, view, answer, expected));
  if (all.includes(null)) return null;
  const best = all.reduce((a, b) => (b.mistakes < a.mistakes ? b : a));
  const rest = sentence(template, view, answer, best, accepted);
  const { switches } = best;
  if (!switches) return rest && `${rest}.`;
  const one = view.flags.length === 1;
  const vars = { total: view.flags.length, rest };
  const alone = one ? text('note.switch') : many('note.switches', switches, vars);
  if (!rest) return `${alone}.`;
  const lead = rest.endsWith(' wrong') ? 'note.so' : 'note.also';
  return `${one ? text(`${lead}.switch`, vars) : many(`${lead}.switches`, switches, vars)}.`;
}
