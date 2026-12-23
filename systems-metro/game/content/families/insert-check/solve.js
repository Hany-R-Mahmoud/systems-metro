const ASK = 'Each new order row is tried on its own. Tap every row the database refuses.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const why = {};
  for (const r of c.rows) {
    if (r.id === null) why[r.tile] = 'key empty';
    else if (c.orders.some((o) => o.id === r.id)) why[r.tile] = 'key taken';
    else if (r.customer === null) {
      if (!c.mayBeEmpty) why[r.tile] = 'customer empty';
    } else if (!c.customers.includes(r.customer)) why[r.tile] = 'no such customer';
  }
  return { answer: Object.keys(why), rules: ['K501', 'K502'], why };
}

export function boardOf(c) {
  const show = (v) => (v === null ? 'none' : v);
  return {
    customers: c.customers.join(', '),
    orders: c.orders.map((o) => `${o.id} (cust ${o.customer})`).join(', '),
    cust: `foreign key to customers, ${c.mayBeEmpty ? 'may be empty' : 'must be filled'}`,
    items: c.rows.map((r) => ({ id: r.tile, label: `id ${show(r.id)}, cust ${show(r.customer)}` })),
  };
}

export function generate(seed, tag = 'insert-check', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const take = (list) => list.splice(int(list.length), 1)[0];
  const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

  const pool = range(1, 9);
  const customers = range(1, 2 + int(3)).map(() => take(pool)).sort((a, b) => a - b);
  const count = 2 + int(2);
  const orders = range(10, 9 + count).map((id) => ({ id, customer: pick(customers) }));
  const mayBeEmpty = random() < 0.5;

  const freshIds = range(10 + count, 29);
  const takenIds = orders.map((o) => o.id);
  const ownIds = [...customers]; // customer ids, all free as order ids
  const make = {
    ok: () => [take(freshIds), pick(customers)],
    repeat: () => [take(freshIds), pick(orders).customer],
    empty: () => [take(freshIds), null],
    own: () => [take(ownIds), pick(customers)],
    taken: () => [take(takenIds), pick(customers)],
    bad: () => [take(freshIds), pick(pool)],
    noid: () => [null, pick(customers)],
  };
  const kinds = level
    ? ['taken', 'bad', 'repeat', 'empty', 'own']
    : ['taken', pick(['bad', 'noid']), 'ok', 'repeat', pick(['empty', 'ok', 'noid', 'own'])];
  const extra = int(4);
  for (let i = 0; i < extra; i += 1) kinds.push(pick(level ? ['ok', 'bad', 'noid', 'repeat'] : ['ok', 'bad', 'empty', 'repeat']));

  const made = [];
  const seen = new Set();
  for (const kind of kinds) {
    if (kind === 'taken' && !takenIds.length) continue;
    const [id, customer] = make[kind]();
    // Two rows with the same empty key and customer would look alike.
    if (seen.has(`${id},${customer}`)) continue;
    seen.add(`${id},${customer}`);
    made.push({ id, customer });
  }
  const rows = [];
  while (made.length) rows.push({ tile: `n${rows.length + 1}`, ...take(made) });

  const c = { id: `insert-check-seed-${seed}`, tag, rules: ['K501', 'K502'], ask: ASK, customers, orders, mayBeEmpty, rows };
  return { ...c, board: boardOf(c) };
}
