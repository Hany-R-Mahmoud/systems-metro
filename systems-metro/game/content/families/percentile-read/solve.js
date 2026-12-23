const RULES = ['K1004', 'K1005', 'K1006'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const sorted = [...c.times].sort((a, b) => a - b);
  // Nearest rank: N percent of the count, rounded up, in whole numbers.
  const at = (n) => sorted[Math.floor((n * sorted.length + 99) / 100) - 1];
  const answer = Object.fromEntries(c.percents.map((n) => [`p${n}`, at(n)]));
  answer.mean = sorted.reduce((a, b) => a + b, 0) / sorted.length;
  return { answer, rules: RULES, sorted };
}

export function generate(seed, tag = 'percentile-read', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const count = level ? 12 : 10;
  const percents = level ? [50, 90, 95] : [50, 90];
  // The sum must divide by this, so the average lands on a 10 ms dial step.
  const unit = level ? 120 : 100;
  for (let tries = 0; tries < 100; tries++) {
    const big = level ? 2 + int(2) : 1 + int(2);
    const times = Array.from({ length: count }, (_, i) => (i < big ? 10 * (40 + int(211)) : 10 * (2 + int(19))));
    const rest = times.reduce((a, b) => a + b, 0) - times[count - 1];
    let last = (unit - (rest % unit)) % unit;
    if (last < 20) last += unit;
    times[count - 1] = last;
    for (let i = count - 1; i > 0; i--) {
      const k = int(i + 1);
      [times[i], times[k]] = [times[k], times[i]];
    }
    const c = {
      id: `percentile-read-seed-${seed}`, tag, rules: RULES,
      ask: level ? 'Set the p50, p90, p95 and the average of these request times.' : 'Set the p50, the p90 and the average of these request times.',
      times, percents, board: { start: 0 },
    };
    const { answer, sorted } = solve(c);
    const top = level ? answer.p95 : sorted[count - 1];
    if (answer.p90 < top && answer.mean !== answer.p50) return c;
  }
  throw new Error(`no case for seed ${seed}`);
}
