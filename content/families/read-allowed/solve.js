const ASK = 'For each promise, tap every result the read may return.';
const BASE = ['strong', 'eventual', 'prefix', 'bounded'];
const NAMES = [['Seats', '$'], ['Stock', '$'], ['Cups', 'Pens'], ['Cars', 'Bikes'], ['Gold', 'Iron']];
const rulesFor = (models) => (models.includes('own') ? ['K626', 'K627', 'K628', 'K610', 'K612'] : ['K626', 'K627', 'K628']);

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const show = (r) => `${r.a}|${r.b}`;

// every result each model permits, from every set of writes a read could reflect (bit i = write i)
function permitted(c) {
  const bits = (list) => list.reduce((mask, w) => mask | (1 << (w.n - 1)), 0);
  const old = bits(c.writes.filter((w) => w.minutesAgo > c.bound));
  const own = bits(c.ownWrites.map((n) => ({ n })));
  const seen = bits(c.seenWrites.map((n) => ({ n })));
  const full = bits(c.writes);
  const holds = {
    strong: (m) => m === full,
    eventual: () => true,
    prefix: (m) => (m & (m + 1)) === 0,
    bounded: (m) => (m & old) === old,
    own: (m) => (m & own) === own,
    monotonic: (m) => (m & seen) === seen,
  };
  const sets = c.models.map(() => new Map());
  for (let m = 0; m <= full; m += 1) {
    const result = { ...c.start };
    c.writes.forEach((w, i) => { if (m & (1 << i)) result[w.key] = w.value; });
    c.models.forEach((model, k) => { if (holds[model](m)) sets[k].set(show(result), result); });
  }
  return sets;
}

export function solve(c) {
  const parts = permitted(c).map((set) => c.items.filter((i) => set.has(show(i))).map((i) => i.id));
  return { answer: { parts }, rules: rulesFor(c.models) };
}

export function generate(seed, tag = 'read-allowed', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const take = (list) => list.splice(int(list.length), 1)[0];
  for (;;) {
    const names = NAMES[int(NAMES.length)];
    const word = (i, v) => (names[i] === '$' ? `$${v}` : `${names[i]} ${v}`);
    const now = [1 + int(8), 1 + int(8)];
    const start = { a: word(0, now[0]), b: word(1, now[1]) };
    const count = level ? 4 + int(2) : 4;
    const bound = [10, 15, 20, 30, 45, 60][int(6)];
    // level 1 puts one write a minute either side of the bound
    const ages = new Set(level ? [bound + 1, bound - 1] : []);
    while (ages.size < count) {
      const age = 1 + int(bound * 2);
      if (age !== bound) ages.add(age);
    }
    const writes = [...ages].sort((x, y) => y - x).map((minutesAgo, i) => {
      const k = int(2);
      now[k] += 1;
      return { n: i + 1, key: 'ab'[k], value: word(k, now[k]), minutesAgo };
    });
    const models = level ? [...BASE, 'own', 'monotonic'] : BASE;
    const numbers = writes.map((w) => w.n);
    const ownWrites = level ? [take(numbers)] : [];
    const seenWrites = level ? [take(numbers)] : [];
    const c = { start, writes, bound, models, ownWrites, seenWrites };

    const sets = permitted(c);
    const [strong, eventual, prefix, bounded] = sets;
    const keys = [...eventual.keys()];
    const groups = [
      keys.filter((k) => prefix.has(k) && !bounded.has(k)),
      keys.filter((k) => bounded.has(k) && !prefix.has(k)),
      keys.filter((k) => sets.every((set, i) => i === 1 || !set.has(k))),
    ];
    if (groups.some((g) => g.length === 0)) continue;
    const chosen = new Set([...strong.keys(), ...groups.map((g) => g[int(g.length)])]);
    const rest = keys.filter((k) => !chosen.has(k));
    const size = 5 + int(2);
    while (chosen.size < size && rest.length) chosen.add(take(rest));
    if (chosen.size < 5) continue;
    const pool = [...chosen];
    const items = [];
    while (pool.length) items.push({ id: `r${items.length + 1}`, ...eventual.get(take(pool)) });

    const board = {
      start: `${start.a} · ${start.b}`,
      writes: writes.map((w) => ({ label: w.value, sub: `#${w.n}, ${w.minutesAgo} min ago` })),
      reader: level ? [{ label: 'This reader', value: `made write #${ownWrites[0]}; an earlier read showed #${seenWrites[0]} (not always the ones before it)` }] : [],
    };
    return { id: `read-allowed-seed-${seed}`, tag, rules: rulesFor(models), ask: ASK, ...c, items, board };
  }
}
