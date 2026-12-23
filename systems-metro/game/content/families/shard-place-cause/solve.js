// Cause step of K613: set the range starts so no shard is over its share and one span stays on one shard.
const BELIEF = 'Ranges of equal width give every shard an equal share.';
const RULES = ['K613'];
const ASK = 'Set where Shard 2 and Shard 3 start: no shard over its share, and the query asks one shard.';
const LAST = 39; // the highest key; the dials in family.json end here
const EQUAL = { from2: 13, from3: 27 };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shardOf = (key, { from2, from3 }) => (key < from2 ? 0 : key < from3 ? 1 : 2);
const asked = (c, set) => Array.from({ length: shardOf(c.span.to, set) - shardOf(c.span.from, set) + 1 }, (_, i) => shardOf(c.span.from, set) + i);
const nameOf = (i) => `Shard ${i + 1}`;
const inList = (names) => (names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);
const inDial = (v) => Number.isInteger(v) && v >= 1 && v <= LAST;

export function judge(c, answer) {
  const { from2, from3 } = answer ?? {};
  if (!inDial(from2) || !inDial(from3)) return { correct: false };
  if (from2 >= from3) return { correct: false, notes: ['Shard 3 has to start above Shard 2.'] };
  const held = [0, 0, 0];
  for (const key of c.keys) held[shardOf(key, answer)]++;
  const names = asked(c, answer).map(nameOf);
  const split = names.length > 1;
  const notes = [
    `Shard 1, Shard 2, Shard 3 hold ${held.join(', ')} keys; at most ${c.share} each.`,
    split ? `The query asks ${inList(names)}.` : `The query asks one shard, ${names[0]}.`,
  ];
  return { correct: !split && held.every((n) => n <= c.share), held, split, notes };
}

function rightPairs(c) {
  const out = [];
  for (let from2 = 1; from2 <= LAST; from2++) {
    for (let from3 = from2 + 1; from3 <= LAST; from3++) {
      if (judge(c, { from2, from3 }).correct) out.push({ from2, from3 });
    }
  }
  return out;
}

export function solve(c) {
  const right = rightPairs(c);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { ...EQUAL } },
    extremes: [{ from2: 1, from3: 2 }, { from2: LAST - 1, from3: LAST }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const set = { from2: answer?.from2 ?? 1, from3: answer?.from3 ?? 2 };
  const held = [0, 0, 0];
  const board = () => ({
    badges: Object.fromEntries(held.map((n, i) => [`s${i + 1}`, `${n} of ${c.share}`])),
    load: Object.fromEntries(held.map((n, i) => [`s${i + 1}`, n / c.share])),
  });
  const frames = c.keys.map((key, at) => {
    const i = shardOf(key, set);
    held[i]++;
    return {
      at,
      board: { token: `s${i + 1}`, ...board() },
      note: `Key ${key} goes to ${nameOf(i)}${held[i] > c.share ? ': over its share' : ''}`,
    };
  });
  const names = asked(c, set).map(nameOf);
  const over = held.flatMap((n, i) => (n > c.share ? [nameOf(i)] : []));
  const split = names.length > 1;
  const end = set.from2 >= set.from3 ? 'Shard 3 has to start above Shard 2'
    : over.length && split ? `${inList(over)} over share; query asks ${names.length} shards`
      : over.length ? `Over share: ${inList(over)}`
        : split ? `Query ${c.span.from} to ${c.span.to} asks ${inList(names)}`
          : `All within share; the query asks only ${names[0]}`;
  frames.push({ board: board(), note: end });
  return frames;
}

export function generate(seed, tag = 'shard-place-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 20000; tries++) {
    const size = hard ? 10 + int(3) : 8 + int(3);
    const keys = new Set();
    // Half of the keys come from one crowded stretch.
    const crowd = int(LAST - 12);
    while (keys.size < size) keys.add(keys.size < size / 2 ? crowd + int(13) : int(LAST + 1));
    const from = 1 + int(LAST - 10);
    const c = {
      keys: [...keys].sort((a, b) => a - b),
      share: Math.ceil(size / 3) + (hard ? 0 : int(2)),
      span: { from, to: from + 5 + int(5) },
    };
    if (judge(c, EQUAL).correct) continue;
    const right = rightPairs(c);
    if (!right.length || right.length > (hard ? 6 : 50)) continue;
    // Level 1: the span has to rule out splits that the share alone would allow.
    if (hard && rightPairs({ ...c, span: { from: 0, to: 0 } }).length === right.length) continue;
    return { id: `shard-place-cause-seed-${seed}`, tag, rules: RULES, ask: ASK, ...c };
  }
  throw new Error(`shard-place-cause: no case for seed ${seed}`);
}
