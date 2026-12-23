const ASK = 'Put each request on the server that gets it.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const start = c.servers.indexOf(c.next);
  const answer = Object.fromEntries(c.requests.map((r, i) => [r.id, c.servers[(start + i) % c.servers.length]]));
  return { answer, rules: ['K304', 'K307'] };
}

export function generate(seed, tag = 'rr-turns', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const servers = [...'ABCDE'.slice(0, level ? 4 + int(2) : 2 + int(3))];
  const next = level ? servers[1 + int(servers.length - 1)] : servers[int(servers.length)];
  const requests = Array.from({ length: level ? 8 : 5 + int(4) }, (_, i) => ({ id: `R${i + 1}`, seconds: 1 + int(3) }));
  // A long first request tempts the player to skip its server.
  requests[0].seconds = 7 + int(6);
  return { id: `rr-turns-seed-${seed}`, tag, rules: ['K304', 'K307'], ask: ASK, servers, next, requests };
}
