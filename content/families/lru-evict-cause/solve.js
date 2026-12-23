// Cause step of rule K6: add reads so that the target is the key that leaves.
const BELIEF = 'The key that was added first leaves, however recently it was read.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One entry per read: what the cache holds after it (next to leave first) and what left.
function play(capacity, reads) {
  const held = [];
  return reads.map((key) => {
    const at = held.indexOf(key);
    let out;
    if (at >= 0) held.splice(at, 1);
    else if (held.length === capacity) out = held.shift();
    held.push(key);
    return { key, again: at >= 0, out, holds: [...held] };
  });
}

// The key that leaves when the last read of the case arrives.
const leaving = (c, added) => play(c.capacity, [...c.before, ...added, ...c.after]).at(-1).out;
const keysOf = (c) => [...new Set(c.before)];
const answerOf = (added) => ({ parts: [added] });

// Every list of up to c.add reads, shortest first.
function choices(c) {
  const all = [[]];
  for (let i = 0; i < all.length; i++) {
    if (all[i].length < c.add) for (const key of keysOf(c)) all.push([...all[i], key]);
  }
  return all;
}

export function solve(c) {
  const right = choices(c).filter((added) => leaving(c, added) === c.target).map(answerOf);
  const keys = keysOf(c);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: answerOf([]) },
    // nothing added, and every place filled
    extremes: [answerOf([]), answerOf(Array.from({ length: c.add }, (_, i) => keys[i % keys.length]))],
    rule: 'K6',
  };
}

export const accepts = (c) => solve(c).accepts;

export function judge(c, answer) {
  const added = answer?.parts?.[0];
  if (!Array.isArray(added) || added.length > c.add || !added.every((key) => c.before.includes(key))) {
    return { correct: false };
  }
  const left = leaving(c, added);
  const notes = [`${left} leaves when ${c.after[0]} arrives, ${left === c.target ? 'as asked' : `not ${c.target}`}.`];
  return { correct: left === c.target, left, notes };
}

export function replay(c, answer) {
  const added = (answer?.parts?.[0] ?? []).slice(0, c.add);
  // The reads after the player's keep their place in the strip, also when places were left empty.
  const skipped = c.add - added.length;
  return play(c.capacity, [...c.before, ...added, ...c.after]).map(({ key, again, out, holds }, i) => ({
    at: i < c.before.length + added.length ? i : i + skipped,
    holds,
    note: again ? `${key} is read again` : out ? `${key} is new: ${out} leaves` : `${key} is new: it is loaded`,
  }));
}

export function generate(seed, tag = 'lru-evict-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let capacity;
  let keys;
  let before;
  let order;
  do {
    capacity = (level === 1 ? 4 : 3) + int(2);
    const from = int(5);
    keys = [...'ABCDEFGHIJ'.slice(from, from + capacity + 1)];
    // Fill the cache, then read up to two of its keys again.
    before = [...keys.slice(0, capacity), ...Array.from({ length: int(3) }, () => keys[int(capacity)])];
    order = play(capacity, before).at(-1).holds;
    // Level 1: the first key read is no longer the next to leave.
  } while (level === 1 && order[0] === keys[0]);
  // The target's place in line is the number of reads it takes. Never 0: adding nothing must fail.
  const place = level === 1 ? 2 + int(2) : 1 + int(2);
  const add = level === 1 ? place : 2; // level 1: every added read is needed
  const target = order[place];
  const after = [keys[capacity]];
  const ask = `Add up to ${add} reads so that ${target} leaves when ${after[0]} arrives.`;
  return { id: `lru-evict-cause-seed-${seed}`, tag, rules: ['K6'], ask, capacity, before, add, after, target };
}
