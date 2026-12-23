const RULES = ['K308', 'K309'];
const ASK = 'Connect each client to the server its key lands on.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const working = c.servers.filter((s) => s !== c.down);
  const answer = c.clients.map((k) => [k.id, working[k.hash % working.length]]);
  return { working, answer, rules: RULES };
}

export function generate(seed, tag = 'hash-route', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  for (;;) {
    const servers = [...'ABCD'].slice(0, level ? 4 : 2 + int(3));
    // With 2 servers one down would leave nothing to work out.
    const down = level || (servers.length > 2 && random() < 0.6) ? servers[int(servers.length)] : null;
    const hashes = new Set();
    const count = level ? 5 : 3 + int(3);
    while (hashes.size < count) hashes.add(4 + int(57));
    const clients = [...hashes].map((hash, i) => ({ id: `k${i + 1}`, hash }));
    const c = { id: `hash-route-seed-${seed}`, tag, rules: RULES, ask: ASK, servers, down, clients };
    const { working, answer } = solve(c);
    if (new Set(answer.map(([, s]) => s)).size < 2) continue;
    if (!level) return c;
    const boundary = clients.some((k) => k.hash % working.length === 0);
    const healthyMoves = clients.some((k, i) => {
      const before = servers[k.hash % servers.length];
      return before !== down && before !== answer[i][1];
    });
    if (boundary && healthyMoves) return c;
  }
}
