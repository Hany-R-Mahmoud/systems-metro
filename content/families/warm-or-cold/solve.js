const ASK = 'Sort each request by what the platform does with it.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// freeAt has one entry per copy. justFreed: only a copy that finished this very second made the request warm.
function walk({ limit, durationS, arrivals }) {
  const freeAt = [];
  let justFreed = false;
  const bins = arrivals.map((t) => {
    const free = freeAt.findIndex((end) => end <= t);
    if (free >= 0) {
      if (freeAt.every((end) => end >= t)) justFreed = true;
      freeAt[free] = t + durationS;
      return 'warm';
    }
    if (freeAt.length === limit) return 'throttled';
    freeAt.push(t + durationS);
    return 'cold';
  });
  return { bins, justFreed };
}

// Items listed grouped or alternating by answer give the answer away.
const lined = (bins) => {
  const k = new Set(bins).size;
  return k > 1 && k < bins.length
    && (bins.every((b, i) => b === bins[i % k]) || bins.filter((b, i) => b !== bins[i - 1]).length === k);
};

export function solve(c) {
  const { bins } = walk(c);
  const answer = Object.fromEntries(c.arrivals.map((t, i) => [`t${t}`, bins[i]]));
  return { answer, rules: bins.includes('throttled') ? ['K1227', 'K1228'] : ['K1227'] };
}

export function generate(seed, tag = 'warm-or-cold', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let c;
  let out;
  do {
    const limit = 1 + int(3);
    const durationS = 2 + int(5);
    let t = 0;
    const arrivals = Array.from({ length: 5 + int(4) }, (_, i) => (i ? (t += 1 + int(durationS)) : 0));
    c = { limit, durationS, arrivals };
    out = walk(c);
  } while (lined(out.bins)
    || (level === 1 ? !out.bins.includes('throttled') || !out.justFreed : new Set(out.bins).size < 2));
  return {
    id: `warm-or-cold-seed-${seed}`, tag, rules: ['K1227', 'K1228'], ask: ASK, ...c,
    board: { limit: `${c.limit} ${c.limit === 1 ? 'copy' : 'copies'}` }, note: 'Requests arriving over time.',
  };
}
