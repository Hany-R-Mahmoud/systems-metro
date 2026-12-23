const RULES = ['K1008'];
const ASK = 'Tap every request that counts as good.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const limit = (item) => c.limits.find((l) => l.name === (c.split ? `Good ${item.route}` : 'Good means')).ms;
  return { answer: c.items.filter((item) => item.status === 200 && item.ms <= limit(item)).map((item) => item.id), rules: RULES };
}

export function generate(seed, tag = 'good-events', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  // Times are whole tens of milliseconds, on the asked side of a limit.
  const fast = (limit) => 10 * (1 + int(limit / 10 - 1));
  const slow = (limit) => limit + 10 * (1 + int((3 * limit) / 10));
  const error = () => pick([500, 503]);
  const size = 8 + int(3);
  let limits;
  let items;
  if (level) {
    const read = pick([100, 150, 200, 250, 300]);
    const write = read + pick([200, 300, 500, 700]);
    limits = [{ name: 'Good read', ms: read }, { name: 'Good write', ms: write }];
    // Between the two limits: good as a write, not good as a read.
    const middle = () => read + 10 * (1 + int((write - read) / 10 - 1));
    items = [
      { route: 'read', status: 200, ms: read }, { route: 'write', status: 200, ms: middle() },
      { route: 'read', status: 200, ms: middle() }, { route: 'write', status: 200, ms: slow(write) },
      { route: pick(['read', 'write']), status: error(), ms: fast(read) },
    ];
    while (items.length < size) {
      const route = pick(['read', 'write']);
      const own = route === 'read' ? read : write;
      items.push({ route, status: pick([200, 200, 200, 500, 503]), ms: pick([fast, slow])(own) });
    }
  } else {
    const ms = pick([100, 150, 200, 250, 300, 400, 500, 800, 1000]);
    limits = [{ name: 'Good means', ms }];
    items = [{ status: 200, ms }, { status: error(), ms: fast(ms) }, { status: 200, ms: slow(ms) }, { status: 200, ms: fast(ms) }];
    while (items.length < size) items.push({ status: pick([200, 200, 200, 500, 503]), ms: pick([fast, fast, slow])(ms) });
  }
  for (let i = items.length - 1; i > 0; i--) {
    const k = int(i + 1);
    [items[i], items[k]] = [items[k], items[i]];
  }
  return {
    id: `good-events-seed-${seed}`, tag, rules: RULES, ask: ASK, split: Boolean(level), limits,
    items: items.map((item, i) => ({ id: `r${i + 1}`, ...item })),
  };
}
