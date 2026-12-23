const ASK = 'Draw links from whoever asks to whoever is asked, so every need is met.';
const SERVICES = ['Shop', 'Catalog', 'Users', 'Stock', 'Billing', 'Mail'];
const WORDS = ['orders', 'prices', 'emails', 'counts', 'bills', 'drafts', 'names', 'carts'];
// Grid places of each service and of its store, so no link runs through a node.
const PLACES = {
  2: [[[0, 0], [0, 1]], [[1, 0], [1, 1]]],
  3: [[[0, 0], [0, 1]], [[2, 0], [2, 1]], [[1, 1], [1, 2]]],
};

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = c.services.flatMap((s) => [
    [s.id, `${s.id}-db`],
    ...s.needs.filter((w) => w !== s.keeps).map((w) => [s.id, c.services.find((o) => o.keeps === w).id]),
  ]);
  return { answer, rules: c.oneServer ? ['K1205', 'K1206'] : ['K1205'] };
}

export function board(c) {
  const places = PLACES[c.services.length];
  const nodes = c.services.flatMap((s, i) => {
    const name = SERVICES.find((n) => n.toLowerCase() === s.id);
    return [
      { id: s.id, piece: 'service', label: name, at: places[i][0] },
      { id: `${s.id}-db`, piece: 'database', label: `${name} data`, at: places[i][1] },
    ];
  });
  const facts = c.services.flatMap((s) => {
    const name = SERVICES.find((n) => n.toLowerCase() === s.id);
    return [
      { label: `${name} keeps`, value: s.keeps },
      { label: `${name} needs`, value: [s.keeps, ...s.needs].join(', ') },
    ];
  });
  if (c.oneServer) facts.push({ label: 'Both stores', value: 'one server' });
  return { nodes, facts };
}

export function generate(seed, tag = 'store-links', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const take = (from, n) => {
    const left = [...from];
    return Array.from({ length: n }, () => left.splice(int(left.length), 1)[0]);
  };
  const count = level === 1 ? 3 : 2 + int(2);
  const names = take(SERVICES, count);
  const words = take(WORDS, count);
  let services;
  const across = () => services.reduce((n, s) => n + s.needs.length, 0);
  do {
    services = names.map((name, i) => ({
      id: name.toLowerCase(),
      keeps: words[i],
      needs: words.filter((w, j) => j !== i && random() < 0.45),
    }));
    // Two services that need each other would stack their remove buttons on the board.
  } while (across() < (level === 1 ? 2 : 1)
    || services.some((a) => services.some((b) => a.needs.includes(b.keeps) && b.needs.includes(a.keeps))));
  const c = { id: `store-links-seed-${seed}`, tag, rules: ['K1205', 'K1206'], ask: ASK, services };
  return { ...c, board: board(c) };
}
