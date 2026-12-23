const ASK = 'Put each request on the server it goes to, or on New pick.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = Object.fromEntries(c.requests.map((r) => [
    r.id, r.cookie && !r.expired && c.healthy.includes(r.cookie) ? r.cookie.toLowerCase() : 'new',
  ]));
  return { answer, rules: ['K310', 'K311'] };
}

function label({ id, cookie, expired }) {
  if (!cookie) return `${id} · no cookie`;
  return `${id} · ${expired ? `${cookie}, expired` : `cookie ${cookie}`}`;
}

export function generate(seed, tag = 'sticky-cookie', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const names = level ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C'];
  for (;;) {
    // One or two healthy servers most of the time, never none.
    const down = new Set([names[int(names.length)], names[int(names.length)]]);
    const healthy = !level && random() < 0.15 ? names : names.filter((n) => !down.has(n));
    const requests = Array.from({ length: level ? 8 : 5 + int(4) }, (_, i) => {
      const cookie = random() < 0.2 ? null : names[int(names.length)];
      return { id: `R${i + 1}`, cookie, expired: cookie !== null && random() < 0.2 };
    });
    const c = {
      id: `sticky-cookie-seed-${seed}`, tag, rules: ['K310', 'K311'], ask: ASK, healthy, requests,
      board: { healthy: healthy.join(', '), bins: [
        ...names.map((n) => ({ id: n.toLowerCase(), label: `Server ${n}`, piece: 'service' })),
        { id: 'new', label: 'New pick', piece: 'balancer' },
      ], items: requests.map((r) => ({ id: r.id, label: label(r) })) },
    };
    const bins = Object.values(solve(c).answer);
    // Level 1 also needs an expired cookie for a healthy server and a live cookie for one that is not.
    const trap = (expired, up) => requests.some((r) => r.cookie && r.expired === expired && healthy.includes(r.cookie) === up);
    if (bins.includes('new') && bins.some((b) => b !== 'new') && (!level || (trap(true, true) && trap(false, false)))) return c;
  }
}
