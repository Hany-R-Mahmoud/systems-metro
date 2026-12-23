const ASK = 'Trace the change: the leader, each yes it waits for in arrival order, then the client.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const need = Math.floor((c.followers.length + 1) / 2);
  const up = c.followers.filter((f) => f.up).map((f) => [f.id, f.ms * (f.lacks + 1)]);
  const path = ['client', 'leader'];
  for (const [id] of [...up].sort((a, b) => a[1] - b[1]).slice(0, need)) path.push(id, 'leader');
  path.push('client');
  return {
    answer: path,
    need,
    yesAt: Object.fromEntries(up),
    rules: c.followers.some((f) => f.up && f.lacks) ? ['K814', 'K816'] : ['K814'],
  };
}

export function board(c) {
  return {
    size: c.followers.length + 1,
    nodes: [
      { id: 'client', piece: 'client', label: 'Client' },
      { id: 'leader', piece: 'service', label: 'Leader' },
      ...c.followers.map((f, i) => ({ id: f.id, piece: 'replica', label: `F${i + 1} ${f.ms} ms`, tag: f.up ? `lacks ${f.lacks}` : 'down' })),
    ],
    links: [{ from: 'client', to: 'leader' }, ...c.followers.map((f) => ({ from: 'leader', to: f.id }))],
  };
}

export function generate(seed, tag = 'log-commit', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const count = level === 1 ? 6 : 4;
  const need = Math.floor((count + 1) / 2);
  const draw = () => {
    const followers = Array.from({ length: count }, (_, i) => ({ id: `f${i + 1}`, ms: 5 * (1 + int(18)), lacks: [0, 0, 1, 2, 3][int(5)], up: int(5) > 0 }));
    const up = followers.filter((f) => f.up);
    const times = up.map((f) => f.ms * (f.lacks + 1));
    if (up.length < need || new Set(times).size < times.length || new Set(followers.map((f) => f.ms)).size < count) return null;
    if (level === 1) {
      const quick = [...up].sort((a, b) => a.ms - b.ms);
      const naive = quick.slice(0, need).map((f) => f.id);
      const real = solve({ followers }).answer.filter((id) => id.startsWith('f'));
      if (up.length === count || !quick[0].lacks || naive.join() === real.join()) return null;
    }
    return followers;
  };
  let followers = null;
  for (let tries = 0; tries < 200 && !followers; tries++) followers = draw();
  // Fallback after 200 misses, so the loop is bounded: a fixed shape with seeded times.
  followers ||= Array.from({ length: count }, (_, i) => ({ id: `f${i + 1}`, ms: 10 + 10 * i + 5 * int(2), lacks: i === 0 ? 3 : 0, up: i !== count - 1 }));
  const c = { id: `log-commit-seed-${seed}`, tag, rules: solve({ followers }).rules, ask: ASK, followers };
  return { ...c, board: board(c) };
}
