// Cause step of K6 and K409: add reads so that LRU and LFU drop the two given keys.
const BELIEF = 'Reading each other key once is enough to make LFU drop the key I leave alone.';
const RULES = ['K6', 'K409'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The keys in the order each policy would drop them; the stable sort keeps the older one first among equals.
function orders(uses) {
  const byAge = [...new Set(uses)].sort((a, b) => uses.lastIndexOf(a) - uses.lastIndexOf(b));
  const count = Object.fromEntries(byAge.map((k) => [k, uses.filter((x) => x === k).length]));
  return { byAge, byCount: [...byAge].sort((a, b) => count[a] - count[b]), count };
}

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

export function judge(c, answer) {
  const added = answer?.parts?.[0];
  if (!Array.isArray(added) || added.length > c.add || !added.every((key) => c.before.includes(key))) {
    return { correct: false };
  }
  const { byAge, byCount } = orders([...c.before, ...added]);
  const notes = [['LRU', byAge[0], c.lru], ['LFU', byCount[0], c.lfu]]
    .map(([policy, out, asked]) => `${policy} drops ${out}, ${out === asked ? 'as asked' : `not ${asked}`}.`);
  return { correct: byAge[0] === c.lru && byCount[0] === c.lfu, lru: byAge[0], lfu: byCount[0], notes };
}

export function solve(c) {
  const right = choices(c).map(answerOf).filter((answer) => judge(c, answer).correct);
  const keys = keysOf(c);
  return {
    answer: right[0],
    accepts: right,
    // every key that neither policy should drop, once
    belief: { text: BELIEF, answer: answerOf(keys.filter((k) => k !== c.lru && k !== c.lfu)) },
    // nothing added, and every place filled
    extremes: [answerOf([]), answerOf(Array.from({ length: c.add }, (_, i) => keys[i % keys.length]))],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const added = (answer?.parts?.[0] ?? []).slice(0, c.add);
  const uses = [...c.before, ...added];
  const frames = uses.map((key, i) => {
    const { byAge, count } = orders(uses.slice(0, i + 1));
    return {
      // The player's places come after the reads of the case, used or not.
      at: i,
      holds: byAge,
      note: count[key] === 1 ? `${key} comes in` : `${key} is used: ${count[key]} uses`,
    };
  });
  const { byAge, byCount, count } = orders(uses);
  const at = c.before.length + c.add;
  const [key] = c.after;
  // Each cache after its own drop, from the key that leaves next to the safe end.
  const lru = [...byAge.slice(1), key];
  const lfu = orders([...uses, key]).byCount.filter((k) => k !== byCount[0]);
  return [
    ...frames,
    { at, holds: lru, leaves: [byAge[0]], note: `LRU cache: ${key} comes in, ${byAge[0]} leaves, used longest ago` },
    // Back to the full cache first, so the second policy's shelf doesn't seem to take a key back in.
    { at, holds: byCount, leaves: [], note: `LFU cache, same uses, before ${key} comes in` },
    { at, holds: lfu, leaves: [byCount[0]], note: `LFU: ${byCount[0]} leaves, fewest uses (${count[byCount[0]]}). LRU dropped ${byAge[0]}` },
  ];
}

const askOf = (c) => `Add up to ${c.add} uses so that LRU drops ${c.lru} and LFU drops ${c.lfu} when ${c.after[0]} arrives.`;

export function generate(seed, tag = 'evict-compare-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 20000; tries++) {
    const from = int(5);
    const keys = [...'ABCDEFGH'.slice(from, from + 3)];
    // Each key at least once; the strip holds 12, so at most 8 uses before the player's.
    const before = Array.from({ length: hard ? 8 : 6 + int(3) }, () => keys[int(3)]);
    if (new Set(before).size < 3) continue;
    const lru = keys[int(3)];
    const lfu = keys.filter((k) => k !== lru)[int(2)];
    const c = { capacity: 3, before, add: hard ? 3 : 2 + int(2), after: ['ABCDEFGHI'[from + 3]], lru, lfu };
    // Level 1: the key LRU should drop is not yet the one used longest ago.
    if (hard && orders(before).byAge[0] === lru) continue;
    const { answer, accepts: right, belief, extremes } = solve(c);
    if (!answer || right.length > (hard ? 3 : 8)) continue;
    if ([belief.answer, extremes[0]].some((a) => judge(c, a).correct)) continue;
    return { id: `evict-compare-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(c), ...c };
  }
  throw new Error(`evict-compare-cause: no case for seed ${seed}`);
}
