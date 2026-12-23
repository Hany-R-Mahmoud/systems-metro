const ASK = 'Set how many of these requests each server gets.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const sum = c.servers.reduce((total, s) => total + s.weight, 0);
  // Multiply first: requests is a whole number of cycles, so this stays exact.
  const answer = Object.fromEntries(c.servers.map((s) => [s.id, (c.requests * s.weight) / sum]));
  return { answer, rules: ['K305'] };
}

export function generate(seed, tag = 'weight-share', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const count = level ? 4 + int(2) : 2 + int(3);
  let weights;
  // At least two servers take part, and an equal split is never right.
  do {
    weights = Array.from({ length: count }, () => (level ? 1 + int(5) : int(6)));
    if (level) weights[int(count)] = 0;
  } while (weights.filter((w) => w > 0).length < 2 || new Set(weights.filter((w) => !level || w > 0)).size === 1);
  const requests = weights.reduce((a, b) => a + b, 0) * (level ? 6 + int(7) : 2 + int(7));
  const servers = weights.map((weight, i) => ({ id: 'ABCDE'[i], weight }));
  return { id: `weight-share-seed-${seed}`, tag, rules: ['K305'], ask: ASK, servers, requests, board: { start: requests } };
}
