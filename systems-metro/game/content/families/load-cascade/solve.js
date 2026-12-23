const ASK = 'One server stops. Tap every other server that goes down because of it, if any.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  let alive = c.servers.filter((s) => s.id !== c.stopped);
  const rounds = [];
  while (alive.length) {
    const over = alive.filter((s) => s.capacity * alive.length < c.total);
    if (!over.length) break;
    rounds.push(over.map((s) => s.id));
    alive = alive.filter((s) => !over.includes(s));
  }
  const down = new Set(rounds.flat());
  return { answer: c.servers.map((s) => s.id).filter((id) => down.has(id)), rules: ['K303'], rounds };
}

function board(servers, stopped) {
  return {
    nodes: [
      { id: 'lb', piece: 'balancer', label: 'Balancer' },
      ...servers.map((s) => ({
        id: s.id, piece: 'service', label: `Server ${s.id.toUpperCase()}`,
        tag: s.id === stopped ? 'stopped' : `cap ${s.capacity}`,
      })),
    ],
    links: servers.map((s) => ({ from: 'lb', to: s.id })),
    pickable: servers.map((s) => s.id).filter((id) => id !== stopped),
  };
}

// Six servers, failures in two rounds or more, and a survivor whose share equals its capacity.
function harder(seed, tag, int) {
  for (;;) {
    const servers = [...'abcdef'].map((id) => ({ id, capacity: 200 + 10 * int(41) }));
    const stopped = servers[int(6)].id;
    const edge = servers[int(6)];
    const left = 2 + int(2);
    const total = edge.capacity * left;
    if (edge.id === stopped || total > 6 * Math.min(...servers.map((s) => s.capacity))) continue;
    const c = { id: `load-cascade-seed-${seed}`, tag, rules: ['K303'], ask: ASK, total, servers, stopped, board: board(servers, stopped) };
    const { answer, rounds } = solve(c);
    if (rounds.length > 1 && answer.length === 5 - left && !answer.includes(edge.id)) return c;
  }
}

export function generate(seed, tag = 'load-cascade', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  if (level) return harder(seed, tag, int);
  const count = 3 + int(4);
  for (;;) {
    const servers = Array.from({ length: count }, (_, i) => ({ id: 'abcdef'[i], capacity: 200 + 10 * int(26) }));
    const stopped = servers[int(count)].id;
    const weakest = Math.min(...servers.map((s) => s.capacity));
    // Before the stop an even share must fit every server.
    const high = Math.floor((weakest * count) / 50);
    const low = Math.floor((weakest * (count - 1)) / 50) - 1;
    const total = 50 * (low + int(high - low + 1));
    const c = { id: `load-cascade-seed-${seed}`, tag, rules: ['K303'], ask: ASK, total, servers, stopped, board: board(servers, stopped) };
    // Most cases should have something to tap.
    if (solve(c).answer.length || random() < 0.2) return c;
  }
}
