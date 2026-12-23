const RULES = ['K1005', 'K1007'];
const EDGES = ['50 ms', '100 ms', '200 ms', '300 ms', '500 ms', '1 s', '2 s', '5 s'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Nearest rank in whole numbers: the percent is counted in tenths, so "99.9" is 999.
function rankOf(percent, total) {
  const [whole, tenth = '0'] = percent.split('.');
  return Math.floor(((Number(whole) * 10 + Number(tenth)) * total + 999) / 1000);
}

export function solve(c) {
  const rank = rankOf(c.percent, c.total);
  let sum = 0;
  const running = c.bands.map((band) => (sum += band.count));
  return { answer: [c.bands[running.findIndex((n) => n >= rank)].id], rules: RULES, rank, running };
}

export function generate(seed, tag = 'percentile-bucket', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  // m rising whole numbers strictly between lo and hi; the caller leaves room for them.
  const between = (lo, hi, m) => {
    let last = lo;
    return Array.from({ length: m }, (_, i) => (last += 1 + int(hi - last - (m - i))));
  };
  const size = 4 + int(3);
  const percent = pick(level ? ['95', '99', '99.9'] : ['95', '99']);
  const total = pick(level ? [4000, 5000, 8000, 10000, 12000, 20000] : [1000, 2000]);
  const rank = rankOf(percent, total);
  // Level 1: a running total lands on the place, or the one before stops one short.
  const short = level ? int(2) === 0 : false;
  const lowest = Math.max(short ? 1 : 0, size - 1 - (total - rank));
  const k = lowest + int(size - lowest);
  const running = [];
  if (k > 0) {
    const before = short ? rank - 1 : rank - 1 - int(Math.floor(total / 25));
    if (k > 1) {
      const first = Math.floor((before * (50 + int(40))) / 100);
      running.push(first, ...between(first, before, k - 2));
    }
    running.push(before);
  }
  if (k === size - 1) running.push(total);
  else {
    const most = total - (size - 1 - k);
    const exact = level ? !short : int(3) === 0;
    const at = exact ? rank : rank + (short ? int(most - rank + 1) : Math.min(most - rank, 1 + int(Math.floor(total / 50))));
    running.push(at, ...between(at, total, size - 2 - k), total);
  }
  const edges = [];
  for (let i = 0; i < EDGES.length; i++) {
    if (int(EDGES.length - i) < size - 1 - edges.length) edges.push(EDGES[i]);
  }
  const bands = running.map((sum, i) => ({
    id: `b${i + 1}`,
    label: i === size - 1 ? `>${edges[i - 1]}` : `≤${edges[i]}`,
    count: sum - (i ? running[i - 1] : 0),
  }));
  return {
    id: `percentile-bucket-seed-${seed}`, tag, rules: RULES,
    ask: `Tap the time band that holds the p${percent} value.`, percent, total, bands,
  };
}
