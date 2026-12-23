const ASK = 'Sort each pair: did one event happen before the other?';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const before = (a, b) => a.every((n, i) => n <= b[i]) && a.some((n, i) => n < b[i]);

export function solve(c) {
  const order = ({ a, b }) => (before(a, b) ? 'a-first' : before(b, a) ? 'b-first' : 'concurrent');
  return { answer: Object.fromEntries(c.pairs.map((p) => [p.id, order(p)])), rules: ['K808', 'K809'] };
}

export function board(c) {
  return { tiles: c.pairs.map((p) => ({ id: p.id, label: `${p.a.join(',')} | ${p.b.join(',')}` })) };
}

export function generate(seed, tag = 'vector-order', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const size = level === 1 ? 4 : 3;
  const places = Array.from({ length: size }, (_, i) => i);
  const make = (kind) => {
    const low = places.map(() => int(8));
    const [up, down] = shuffle([...places]);
    // At level 1 a concurrent pair starts with every place of `high` larger, then one is swapped.
    const all = level === 1 && kind === 'concurrent';
    const high = low.map((n, i) => n + (all || i === up ? 1 + int(2) : int(3) && int(3)));
    if (kind === 'concurrent') {
      const at = level === 1 ? up : down;
      if (level !== 1) high[down] = low[down] + 1 + int(2);
      [low[at], high[at]] = [high[at], low[at]];
    }
    // Every event counts itself, so no event's vector is all zeros.
    if (low.every((n) => n === 0)) {
      low[up]++;
      high[up]++;
    }
    const swap = kind === 'b-first' || (kind === 'concurrent' && int(2));
    return swap ? { a: high, b: low } : { a: low, b: high };
  };
  const kinds = ['a-first', 'b-first', 'concurrent'];
  const wanted = [...kinds, 'concurrent'];
  while (wanted.length < 6) wanted.push(kinds[int(3)]);
  const pairs = shuffle(wanted).map((kind, i) => ({ id: `P${i + 1}`, ...make(kind) }));
  const c = { id: `vector-order-seed-${seed}`, tag, rules: ['K808', 'K809'], ask: ASK, pairs };
  return { ...c, board: board(c) };
}
