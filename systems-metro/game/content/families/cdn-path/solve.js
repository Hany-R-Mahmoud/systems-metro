const RULES = ['K5', 'K321', 'K322', 'K323'];
const ASK = 'Move each request to where it is answered, and back to the user.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const nearest = (edges) => edges.reduce((a, b) => (b.latencyMs < a.latencyMs ? b : a));

export function solve(c) {
  const { id: edge, age: start } = nearest(c.edges);
  let age = start;
  const hits = [];
  const paths = c.after.map((seconds) => {
    if (age !== null) age += seconds;
    const hit = age !== null && age < c.lifetime;
    hits.push(hit);
    if (hit) return ['user', edge, 'user'];
    if (!c.private) age = 0;
    return ['user', edge, 'origin', edge, 'user'];
  });
  return { edge, hits, answer: { parts: paths }, rules: RULES };
}

export function generate(seed, tag = 'cdn-path', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const step = (max) => 5 * (1 + int(max / 5));
  const lifetime = [30, 60, 90, 120, 300][int(5)];
  const isPrivate = !level && random() < 0.2;
  const delays = new Set();
  while (delays.size < 3) delays.add(10 + 5 * int(18));
  const edges = [...delays].map((latencyMs, i) => ({
    id: 'ABC'[i],
    latencyMs,
    age: isPrivate || random() < 0.4 ? null : step(lifetime + 30) - 5,
  }));
  const after = [0, step(lifetime)];
  if (level || random() < 0.5) after.push(step(lifetime));
  if (level) {
    // Another edge holds a copy, so the nearest one is not the only tempting answer.
    const near = nearest(edges);
    edges.find((e) => e !== near).age ??= step(lifetime) - 5;
    // One later request arrives exactly when the copy's age reaches the lifetime.
    const at = 1 + int(2);
    let age = near.age !== null && near.age < lifetime ? near.age : 0;
    if (at === 2) age = age + after[1] < lifetime ? age + after[1] : 0;
    after[at] = lifetime - age;
  }
  return { id: `cdn-path-seed-${seed}`, tag, rules: RULES, ask: ASK, lifetime, private: isPrivate, edges, after };
}
