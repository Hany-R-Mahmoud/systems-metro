const ASK = 'Sort each call: does it get a slot, or is it refused?';
const RULES = ['K916', 'K917', 'K918'];
const NAMES = ['Pay', 'Search', 'Mail', 'Maps', 'Photos'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const key = (name) => (c.shared ? 'shared' : name);
  const pools = c.shared ? [{ name: 'shared', ...c.shared }] : c.pools;
  const free = Object.fromEntries(pools.map((p) => [p.name, p.slots - p.busy]));
  const answer = {};
  let n = 0;
  for (const e of c.events) {
    if (e.end) { free[key(e.end)] += 1; continue; }
    const got = free[key(e.call)] > 0;
    if (got) free[key(e.call)] -= 1;
    answer[`c${++n}`] = got ? 'in' : 'out';
  }
  return { answer, rules: RULES };
}

// What the board shows, derived from the pools and events.
function board({ shared, pools, events }) {
  const facts = (shared ? [{ name: 'Shared', ...shared }] : pools)
    .map((p) => ({ label: `${p.name} pool`, value: `${p.slots} slots, ${p.busy} busy` }));
  const ends = events.some((e) => e.end);
  facts.push(ends ? { label: 'An ending call', value: 'frees its slot' } : { label: 'Calls ending', value: 'none' });
  const calls = [];
  const items = events.map((e) => {
    if (e.end) return { label: `${e.end} ends` };
    const label = `${calls.length + 1} · ${e.call}`;
    calls.push({ id: `c${calls.length + 1}`, label });
    return { label };
  });
  return { facts, strips: ends ? [{ label: 'In order', items }] : [], calls };
}

export function generate(seed, tag = 'pool-admit', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const k = int(i + 1);
      [list[i], list[k]] = [list[k], list[i]];
    }
    return list;
  };
  const pool = (name, free) => {
    const busy = 1 + int(3);
    return { name, slots: busy + free, busy };
  };
  const calls = (name, n) => Array.from({ length: n }, () => ({ call: name }));
  const [a, b, third] = shuffle([...NAMES]);
  let inputs;
  if (level) {
    // Pool a fills, one of its calls ends, it fills again; pool b keeps room all the way.
    const free = int(2);
    const own = [...calls(a, free + 1), { end: a }, ...calls(a, 1 + int(2))];
    const m = 1 + int(3);
    const other = calls(b, m);
    if (int(2)) other.splice(int(m), 0, { end: b });
    const events = [];
    while (own.length || other.length) {
      events.push((random() * (own.length + other.length) < own.length ? own : other).shift());
    }
    inputs = { pools: shuffle([pool(a, free), pool(b, m + 1)]), events };
  } else if (int(3) === 0) {
    const free = 1 + int(4);
    const n = Math.max(3, free + 1 + int(8 - free));
    inputs = { shared: pool('Shared', free), events: Array.from({ length: n }, () => ({ call: [a, b, third][int(3)] })) };
    delete inputs.shared.name;
  } else {
    const free = int(3);
    const pools = [pool(a, free), pool(b, 1 + int(4))];
    const events = [...calls(a, free + 1 + int(2)), ...calls(b, 2 + int(2))];
    if (int(2)) {
      pools.push(pool(third, int(3)));
      events.push({ call: third });
    }
    inputs = { pools: shuffle(pools), events: shuffle(events) };
  }
  return { id: `pool-admit-seed-${seed}`, tag, rules: RULES, ask: ASK, ...inputs, ...board(inputs) };
}
