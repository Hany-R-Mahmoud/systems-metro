const ASK = 'Put each table in the service that should own it.';
const SERVICES = ['Shop', 'Catalog', 'Stats', 'Search', 'Billing', 'Users'];
const TABLES = ['orders', 'prices', 'users', 'carts', 'stock', 'reviews', 'clicks', 'bills'];
const RATES = [5, 10, 20, 50, 100, 300, 900, 2000];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Items listed grouped or alternating by answer give the answer away.
const lined = (bins) => {
  const k = new Set(bins).size;
  return k > 1 && k < bins.length
    && (bins.every((b, i) => b === bins[i % k]) || bins.filter((b, i) => b !== bins[i - 1]).length === k);
};

export function solve(c) {
  return { answer: Object.fromEntries(c.tables.map((t) => [t.id, t.writer])), rules: ['K1205', 'K1207'] };
}

export function board(c) {
  const name = new Map(c.services.map((s) => [s.toLowerCase(), s]));
  return {
    bins: c.services.map((s) => ({ id: s.toLowerCase(), label: s, piece: 'service' })),
    writes: c.tables.map((t) => ({ label: `${name.get(t.writer)}: ${t.name}` })),
    reads: c.tables.flatMap((t) => t.readers.map((r) => ({ label: `${name.get(r.service)}: ${t.name} ${r.perMin}` }))),
  };
}

export function generate(seed, tag = 'data-owner', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const take = (from, n) => {
    const left = [...from];
    return Array.from({ length: n }, () => left.splice(int(left.length), 1)[0]);
  };
  const services = take(SERVICES, level === 1 ? 3 : 2 + int(2));
  const ids = services.map((s) => s.toLowerCase());
  const names = take(TABLES, level === 1 ? 6 : 4 + int(3));
  let tables;
  // Tables whose busiest reader is not the writer.
  const tempting = () => tables.filter((t) => t.readers.length
    && t.readers.reduce((a, b) => (b.perMin > a.perMin ? b : a)).service !== t.writer).length;
  do {
    // One reader per table: more chips do not fit the phone tray.
    tables = names.map((name) => ({
      id: name,
      name,
      writer: ids[int(ids.length)],
      readers: [{ service: ids[int(ids.length)], perMin: RATES[int(RATES.length)] }],
    }));
  } while (tempting() < (level === 1 ? 2 : 1) || new Set(tables.map((t) => t.writer)).size < 2
    || lined(tables.map((t) => t.writer)));
  const c = { id: `data-owner-seed-${seed}`, tag, rules: ['K1205', 'K1207'], ask: ASK, services, tables };
  return { ...c, board: board(c) };
}
