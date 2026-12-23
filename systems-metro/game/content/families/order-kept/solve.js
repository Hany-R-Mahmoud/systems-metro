const ASK = 'Tap each pair that is sure to be read in the order it was sent.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const partitions = Object.fromEntries(c.messages.map((m, i) => [m.id, m.key % (c.grow && i >= c.grow.after ? c.grow.to : c.count)]));
  return {
    answer: c.pairs.filter(([a, b]) => partitions[a] === partitions[b]).map((p) => p.join('-')),
    partitions,
    rules: c.grow ? ['K710', 'K711', 'K712'] : ['K710', 'K711'],
  };
}

export function board(c) {
  const items = c.messages.map((m) => ({ label: m.id, sub: `key ${m.key}` }));
  if (c.grow) {
    const extra = c.grow.to - c.count;
    items.splice(c.grow.after, 0, { label: `+${extra}`, sub: extra > 1 ? 'partitions' : 'partition' });
  }
  return {
    facts: [
      { label: 'Partitions', value: `${c.count}` },
      { label: 'Later', value: c.grow ? `${c.grow.to}, after M${c.grow.after}` : 'no change' },
      { label: 'Key goes to', value: 'remainder of key ÷ count' },
      { label: 'Stored messages', value: 'are never moved' },
    ],
    strips: [{ label: 'Sent in this order', items }],
    pairs: c.pairs.map(([a, b]) => ({ id: `${a}-${b}`, label: `${a} then ${b}` })),
  };
}

export function generate(seed, tag = 'order-kept', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  for (;;) {
    const count = 2 + int(3);
    const n = 4 + int(3);
    const grow = level === 1 || int(2) ? { after: 2 + int(n - 3), to: count + 1 + int(count) } : null;
    const pool = Array.from({ length: 3 }, () => 1 + int(20));
    const messages = Array.from({ length: n }, (_, i) => ({ id: `M${i + 1}`, key: pool[int(3)] }));
    const all = messages.flatMap((a, i) => messages.slice(i + 1).map((b) => [a.id, b.id]));
    const full = solve({ count, grow, messages, pairs: all });
    const key = (id) => messages[id.slice(1) - 1].key;
    const sure = ([a, b]) => full.partitions[a] === full.partitions[b];
    const chosen = [];
    if (level === 1) {
      const across = ([a, b]) => a.slice(1) <= grow.after && b.slice(1) > grow.after;
      const wanted = [
        (p) => key(p[0]) === key(p[1]) && across(p) && !sure(p),
        (p) => key(p[0]) === key(p[1]) && across(p) && sure(p),
        (p) => key(p[0]) !== key(p[1]) && sure(p),
      ].map((test) => all.filter(test));
      if (wanted.some((list) => !list.length)) continue;
      chosen.push(...wanted.map((list) => list[int(list.length)]));
    }
    const rest = all.filter((p) => !chosen.includes(p));
    const size = 5 + int(2);
    while (chosen.length < size && rest.length) chosen.push(...rest.splice(int(rest.length), 1));
    if (chosen.every(sure) || !chosen.some(sure)) continue;
    const pairs = chosen.sort((a, b) => all.findIndex((p) => p.join() === a.join()) - all.findIndex((p) => p.join() === b.join()));
    const c = { id: `order-kept-seed-${seed}`, tag, rules: full.rules, ask: ASK, count, grow, messages, pairs };
    return { ...c, board: board(c) };
  }
}
