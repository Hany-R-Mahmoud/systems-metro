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

export function replay(c) {
  const order = [];
  return c.accesses.map((key, at) => {
    const held = order.indexOf(key);
    let note = `${key} is new: it is loaded`;
    if (held >= 0) {
      order.splice(held, 1);
      note = `${key} is read again`;
    } else if (order.length === c.capacity) {
      note = `${key} is new: ${order.shift()} leaves`;
    }
    order.push(key);
    return { at, holds: [...order], note };
  });
}

// What would leave if a read did not count as a use.
function firstInOut({ capacity, accesses }) {
  const order = [];
  const out = [];
  for (const key of accesses) {
    if (order.includes(key)) continue;
    if (order.length === capacity) out.push(order.shift());
    order.push(key);
  }
  return out;
}

export function generate(seed, tag = 'lru-evict', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const capacity = level === 1 ? 3 + int(2) : 2;
  let accesses;
  // More distinct keys than places, so at least one key always leaves.
  // Level 0 is the retry: the size of the first try (lru-02, room for 2 and 4 reads), or one read more.
  // Level 1: longer, three or more keys leave, and reading a held key changes which ones.
  const tooEasy = () => {
    const { evicted } = solve({ capacity, accesses });
    return evicted.length < 3 || evicted.join() === firstInOut({ capacity, accesses }).join();
  };
  do {
    const keys = 'ABCDEF'.slice(0, Math.min(6, capacity + 1 + int(3)));
    accesses = Array.from({ length: level === 1 ? 10 + int(3) : 4 + int(2) }, () => keys[int(keys.length)]);
  } while (level === 1 ? tooEasy() : new Set(accesses).size <= capacity);
  return { id: `lru-evict-seed-${seed}`, tag, rules: ['K6'], ask: ASK, capacity, accesses, note: NOTE };
}
