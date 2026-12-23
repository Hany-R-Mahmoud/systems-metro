const ASK = 'Sort each use of another module. Shop: Bill.charge means Shop calls Bill.';
// name: [table, its functions]
const MODULES = {
  Shop: ['carts', ['quote', 'hold', 'refund']],
  Tax: ['rates', ['rate', 'round', 'quote']],
  Bill: ['bills', ['charge', 'refund', 'round']],
  Ship: ['boxes', ['quote', 'hold', 'rate']],
  Stock: ['stock', ['hold', 'round', 'rate']],
  Web: ['pages', ['quote', 'rate', 'hold']],
};
const VERB = { read: 'reads', write: 'writes' };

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
  const offers = new Map(c.modules.map((m) => [m.name, m.offers]));
  const answer = Object.fromEntries(c.uses.map((u) =>
    [u.id, u.kind === 'call' && offers.get(u.module).includes(u.target) ? 'keeps' : 'breaks']));
  return { answer, rules: ['K1202', 'K1203'] };
}

export function board(c) {
  const facts = c.modules.flatMap((m) => [
    { label: `${m.name} offers`, value: m.offers.join(', ') },
    { label: `${m.name}'s table`, value: m.table },
  ]);
  if (c.shared) facts.push({ label: 'All modules', value: 'one app, one db' });
  const items = c.uses.map((u) => ({
    id: u.id,
    label: u.kind === 'call' ? `${u.by}: ${u.module}.${u.target}` : `${u.by} ${VERB[u.kind]} ${u.target}`,
  }));
  return { facts, items };
}

export function generate(seed, tag = 'boundary-breaks', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const names = Object.keys(MODULES);
  const count = level === 1 ? 3 : 2 + int(2);
  const modules = Array.from({ length: count }, () => {
    const name = names.splice(int(names.length), 1)[0];
    const [table, fns] = MODULES[name];
    const offers = [...fns];
    offers.splice(int(3), 1);
    if (random() < 0.4) offers.splice(int(2), 1);
    return { name, offers, table };
  });
  const size = level === 1 ? 7 : 5 + int(2);
  const use = () => {
    const owner = pick(modules);
    const by = pick(modules.filter((m) => m !== owner)).name;
    const r = random();
    if (r >= 0.65) return { by, kind: r < 0.85 ? 'read' : 'write', module: owner.name, target: owner.table };
    const hidden = MODULES[owner.name][1].filter((fn) => !owner.offers.includes(fn));
    return { by, kind: 'call', module: owner.name, target: pick(r < 0.45 ? owner.offers : hidden) };
  };
  let uses;
  const poor = () => {
    const bins = Object.values(solve({ modules, uses }).answer);
    if (lined(bins)) return true;
    if (!bins.includes('keeps') || !bins.includes('breaks')) return true;
    return level === 1 && !(uses.some((u) => u.kind === 'read')
      && uses.some((u) => u.kind === 'call' && !modules.find((m) => m.name === u.module).offers.includes(u.target)));
  };
  do {
    const seen = new Map();
    while (seen.size < size) {
      const u = use();
      seen.set(`${u.by} ${u.kind} ${u.module} ${u.target}`, u);
    }
    uses = [...seen.values()].map((u, i) => ({ id: `u${i + 1}`, ...u }));
  } while (poor());
  const c = { id: `boundary-breaks-seed-${seed}`, tag, rules: ['K1202', 'K1203'], ask: ASK, modules, uses };
  return { ...c, board: board(c) };
}
