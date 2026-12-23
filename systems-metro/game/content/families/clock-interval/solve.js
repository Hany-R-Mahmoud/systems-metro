const ASK = 'For each pair of readings, say which event was first, if you can.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const order = ({ x, y }) => (x.t + x.e < y.t - y.e ? 'x' : y.t + y.e < x.t - x.e ? 'y' : 'unsure');

export function solve(c) {
  return { answer: Object.fromEntries(c.pairs.map((p) => [p.id, order(p)])), rule: 'K802' };
}

export function generate(seed, tag = 'clock-interval', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  // Each kind says how far Y's reading is from X's, given the sum d of the two bounds.
  const kinds = {
    x: (d) => d + 1 + int(12),
    y: (d) => -(d + 1 + int(12)),
    unsure: (d) => int(2 * d + 1) - d,
    touching: (d) => (int(2) ? d : -d),
    clear: (d) => (int(2) ? d + 1 : -(d + 1)),
  };
  const wanted = level === 1 ? ['x', 'y', 'unsure', 'touching', 'clear'] : ['x', 'y', 'unsure'];
  while (wanted.length < 6) wanted.push(['x', 'y', 'unsure'][int(3)]);
  const pairs = shuffle(wanted).map((kind, i) => {
    const ex = 1 + int(20);
    const ey = level === 1 ? 1 + ((ex + int(19)) % 20) : 1 + int(20);
    const t = 100 * (i + 1) + int(60);
    return { id: `P${i + 1}`, x: { t, e: ex }, y: { t: t + kinds[kind](ex + ey), e: ey } };
  });
  return { id: `clock-interval-seed-${seed}`, tag, rules: ['K802'], ask: ASK, pairs };
}
