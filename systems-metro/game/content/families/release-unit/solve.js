const ASK = 'Tap every module that has to be shipped again.';
const NAMES = ['Shop', 'Bill', 'Stock', 'Search', 'Tax', 'Ship', 'Mail', 'Users'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const shipped = new Set(c.units.filter((u) => u.some((m) => c.changed.includes(m))).flat());
  return { answer: c.modules.filter((m) => shipped.has(m)).map((m) => m.toLowerCase()), rule: 'K1201' };
}

// One or more grid columns per unit, three rows high, so no frame takes in another unit's module.
export function board(c) {
  let column = 0;
  const nodes = c.units.flatMap((unit) => {
    const placed = unit.map((name, i) => (
      { id: name.toLowerCase(), piece: 'service', label: name, at: [column + Math.floor(i / 3), i % 3] }));
    column += Math.ceil(unit.length / 3);
    return placed;
  });
  const zones = c.units.map((unit, i) => (
    { id: `app-${i + 1}`, label: `App ${i + 1}`, nodes: unit.map((m) => m.toLowerCase()) }));
  return { changed: c.changed.join(', '), nodes, zones };
}

export function generate(seed, tag = 'release-unit', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pool = [...NAMES];
  const modules = Array.from({ length: 4 + int(3) }, () => pool.splice(int(pool.length), 1)[0]);
  const count = level === 1 ? 3 : 2 + int(2);
  let units;
  let changed;
  do {
    units = Array.from({ length: count }, () => []);
    modules.forEach((m) => units[int(count)].push(m));
    const left = [...modules];
    changed = Array.from({ length: level === 1 ? 2 : 1 + int(2) }, () => left.splice(int(left.length), 1)[0]);
  } while (units.some((u) => !u.length) || solve({ modules, units, changed }).answer.length === modules.length);
  const c = { id: `release-unit-seed-${seed}`, tag, rules: ['K1201'], ask: ASK, modules, units, changed };
  return { ...c, board: board(c) };
}
