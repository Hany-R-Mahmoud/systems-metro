const ASK = 'The last use needs room. Which key does each policy drop?';
const RULES = ['K6', 'K409', 'K410'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The keys in the order each policy would drop them; stable sorts keep the older one first among equals.
function orders(before) {
  const entered = [...new Set(before)];
  const uses = Object.fromEntries(entered.map((k) => [k, before.filter((x) => x === k).length]));
  const byAge = [...entered].sort((a, b) => before.lastIndexOf(a) - before.lastIndexOf(b));
  const byCount = [...byAge].sort((a, b) => uses[a] - uses[b]);
  return { entered, byAge, byCount, uses };
}

export function solve(c) {
  const before = c.accesses.slice(0, -1);
  const { entered, byAge, byCount, uses } = orders(before);
  return { answer: { lru: byAge[0], lfu: byCount[0], fifo: entered[0] }, rules: RULES, uses };
}

// The cache fills, then the same keys line up once per policy with the dropped one at the front.
export function replay(c) {
  const before = c.accesses.slice(0, -1);
  const added = c.accesses[c.accesses.length - 1];
  const { entered, byAge, byCount, uses } = orders(before);
  const fill = before.map((key, at) => ({
    at, holds: [...new Set(before.slice(0, at + 1))],
    note: before.indexOf(key) === at ? `${key} comes in` : `${key} is used again`,
  }));
  const at = before.length;
  return [
    ...fill,
    { at, holds: entered, note: `${added} needs room. FIFO drops ${entered[0]}: it came first` },
    { at, holds: byAge, note: `By last use: LRU drops ${byAge[0]}` },
    { at, holds: byCount, note: `By number of uses (${uses[byCount[0]]}): LFU drops ${byCount[0]}` },
  ];
}

export function generate(seed, tag = 'evict-compare', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  // Level 0 is the retry: the size of the first try (ec-two-reads, room for 3 and 2 reads), or one read more.
  const capacity = level === 1 ? 4 : 3;
  const keys = [...'ABCD'.slice(0, capacity)];
  for (;;) {
    const left = [...keys];
    const accesses = [];
    while (left.length) accesses.push(left.splice(int(left.length), 1)[0]);
    const reads = level === 1 ? 5 + int(3) : 2 + int(2);
    for (let i = 0; i < reads; i++) accesses.push(keys[int(capacity)]);
    accesses.push('ABCDE'[capacity]);
    // A case where all three policies agree would not tell them apart; at level 1 all three differ.
    if (new Set(Object.values(solve({ accesses }).answer)).size < (level === 1 ? 3 : 2)) continue;
    return { id: `evict-compare-seed-${seed}`, tag, rules: RULES, ask: ASK, capacity, accesses, keys };
  }
}
