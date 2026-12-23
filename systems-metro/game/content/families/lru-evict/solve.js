const ASK = 'Which keys leave the cache, in what order, and which keys remain?';
const NOTE = 'Each access reads the key; on a miss the key is loaded into the cache.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const order = [];
  const evicted = [];
  let hits = 0;
  for (const key of c.accesses) {
    const at = order.indexOf(key);
    if (at >= 0) {
      hits++;
      order.splice(at, 1);
    } else if (order.length === c.capacity) {
      evicted.push(order.shift());
    }
    order.push(key);
  }
  return { hits, misses: c.accesses.length - hits, evicted, leastToMostRecent: order };
}

export function generate(seed, tag = 'lru-evict') {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const capacity = 1 + int(4);
  let accesses;
  // More distinct keys than places, so at least one key always leaves.
  do {
    const keys = 'ABCDEF'.slice(0, Math.min(6, capacity + 1 + int(3)));
    accesses = Array.from({ length: 3 + int(8) }, () => keys[int(keys.length)]);
  } while (new Set(accesses).size <= capacity);
  return { id: `lru-evict-seed-${seed}`, tag, rules: ['K6'], ask: ASK, capacity, accesses, note: NOTE };
}
