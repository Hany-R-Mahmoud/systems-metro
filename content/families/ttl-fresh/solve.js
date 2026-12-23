const ASK = 'Can the cache answer with this stored response without asking the origin?';
const LIFETIMES = [10, 30, 60, 120, 300, 600, 900, 1800, 3600, 86400];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  return { fresh: c.freshnessLifetimeSeconds > c.currentAgeSeconds };
}

export function generate(seed, tag = 'ttl-fresh') {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const lifetime = LIFETIMES[int(LIFETIMES.length)];
  const age = [lifetime, lifetime - 1, lifetime + 1, int(lifetime), lifetime + 1 + int(lifetime)][int(5)];
  return {
    id: `ttl-fresh-seed-${seed}`, tag, rules: ['K5'], ask: ASK,
    freshnessLifetimeSeconds: lifetime, currentAgeSeconds: age,
  };
}
