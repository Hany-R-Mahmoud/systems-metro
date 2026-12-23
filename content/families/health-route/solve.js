const RULES = ['K306', 'K315', 'K316', 'K317'];
const ASK = 'All three start in rotation. Move the request to the server that gets it now.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inRotation(checks, fall, rise) {
  let inside = true;
  let run = 0;
  for (const check of checks.split(' ')) {
    run = check === (inside ? 'F' : 'P') ? run + 1 : 0;
    if (run === (inside ? fall : rise)) {
      inside = !inside;
      run = 0;
    }
  }
  return inside;
}

export function solve(c) {
  const healthy = c.servers.filter((s) => inRotation(s.checks, c.fall, c.rise));
  const failOpen = healthy.length === 0;
  const chosen = (failOpen ? c.servers : healthy).reduce((a, b) => (b.open < a.open ? b : a));
  return { inRotation: healthy.map((s) => s.id), failOpen, answer: ['client', 'lb', chosen.id], rules: RULES };
}

export function generate(seed, tag = 'health-route', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const fall = level ? 3 : 2 + int(2);
  const rise = level ? 3 : 2 + int(2);
  const length = level ? 8 : 4 + int(3);
  for (;;) {
    const open = new Set();
    while (open.size < 3) open.add(int(13));
    const servers = [...open].map((n, i) => ({
      id: 'ABC'[i],
      open: n,
      checks: Array.from({ length }, () => (random() < 0.5 ? 'F' : 'P')).join(' '),
    }));
    const c = { id: `health-route-seed-${seed}`, tag, rules: RULES, ask: ASK, fall, rise, servers };
    const { inRotation: healthy } = solve(c);
    if (healthy.length === 3) continue;
    if (!level) return c;
    // Level 1: the server that looks idlest is out, and another one is in.
    const idlest = servers.reduce((a, b) => (b.open < a.open ? b : a));
    if (healthy.length && !healthy.includes(idlest.id)) return c;
  }
}
