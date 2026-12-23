const ASK = 'Tap every request the server turns away.';
const RULES = ['K924', 'K925', 'K926'];
const ORDER = ['must', 'high', 'low', 'spare'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cost = (level, cheap) => (cheap && (level === 'low' || level === 'spare') ? 1 : 2);

export function solve(c) {
  // sort is stable, so arrival order holds inside a level.
  const queue = [...c.requests].sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level));
  let used = 0;
  let served = 0;
  while (served < queue.length && used + cost(queue[served].level, c.cheap) <= c.capacity) {
    used += cost(queue[served].level, c.cheap);
    served += 1;
  }
  const away = new Set(queue.slice(served).map((r) => r.id));
  return { answer: c.requests.filter((r) => away.has(r.id)).map((r) => r.id), rules: RULES };
}

export function generate(seed, tag = 'shed-reject', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const count = 6 + int(5);
  const levels = Array.from({ length: count }, () => ORDER[int(4)]);
  let cheap = Boolean(level) || int(2) === 1;
  let capacity;
  if (level) {
    // A must, a high and a low or spare, then shuffled.
    levels.splice(0, 3, 'must', 'high', ORDER[2 + int(2)]);
    for (let i = levels.length - 1; i > 0; i--) {
      const k = int(i + 1);
      [levels[i], levels[k]] = [levels[k], levels[i]];
    }
    // Room for k full answers and one unit more: the next full one is turned away and the unit stays unused.
    const full = levels.filter((l) => cost(l, true) === 2).length;
    capacity = 2 * (1 + int(full - 1)) + 1;
  } else {
    const total = levels.reduce((sum, l) => sum + cost(l, cheap), 0);
    capacity = Math.max(4, total - int(8));
  }
  const requests = levels.map((l, i) => ({ id: `r${i + 1}`, level: l }));
  return { id: `shed-reject-seed-${seed}`, tag, rules: RULES, ask: ASK, capacity, cheap, requests };
}
