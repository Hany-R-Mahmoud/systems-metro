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

export function solve(c) {
  const before = c.accesses.slice(0, -1);
  const entered = [...new Set(before)];
  const uses = Object.fromEntries(entered.map((k) => [k, before.filter((x) => x === k).length]));
  // Oldest last use first; the stable sort keeps that order among equal counts.
  const byAge = [...entered].sort((a, b) => before.lastIndexOf(a) - before.lastIndexOf(b));
  const lfu = [...byAge].sort((a, b) => uses[a] - uses[b])[0];
  return { answer: { lru: byAge[0], lfu, fifo: entered[0] }, rules: RULES, uses };
}

export function generate(seed, tag = 'evict-compare') {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const capacity = 3 + int(2);
  const keys = [...'ABCD'.slice(0, capacity)];
  for (;;) {
    const left = [...keys];
    const accesses = [];
    while (left.length) accesses.push(left.splice(int(left.length), 1)[0]);
    const reads = 2 + int(6);
    for (let i = 0; i < reads; i++) accesses.push(keys[int(capacity)]);
    accesses.push('ABCDE'[capacity]);
    // A case where all three policies agree would not tell them apart.
    if (new Set(Object.values(solve({ accesses }).answer)).size < 2) continue;
    return { id: `evict-compare-seed-${seed}`, tag, rules: RULES, ask: ASK, capacity, accesses, keys };
  }
}
