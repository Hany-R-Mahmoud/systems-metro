const ASK = 'Tap every plan that meets all the needs.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rulesOf = (c) => ['K601', ...(c.noStop ? ['K602'] : []), 'K603', ...(c.sessionInMemory ? ['K604'] : [])];

export function solve(c) {
  const left = {};
  const answer = [];
  for (const p of c.plans) {
    left[p.id] = Math.max(0, p.count - c.spare) * p.cap;
    if (left[p.id] >= c.load && !(c.noStop && p.kind === 'swap') && !(c.sessionInMemory && p.count > 1)) answer.push(p.id);
  }
  return { answer, rules: rulesOf(c), left };
}

export function board(c) {
  return {
    plans: c.plans.map((p) => ({
      id: p.id,
      label: `${p.kind === 'swap' ? 'Swap' : 'Grow'} to ${p.count} × ${p.cap}`,
    })),
  };
}

export function generate(seed, tag = 'scale-plans', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  let c;
  let solved;
  do {
    const nowCap = pick([100, 150, 200, 250, 300, 400]);
    const k = 2 + int(4);
    const hard = level === 1;
    const load = k * nowCap - (hard ? 0 : pick([0, 0, 50]));
    const limit = hard ? 'stop' : pick(['none', 'none', 'stop', 'session']);
    const spare = hard ? 2 : limit === 'session' ? 0 : int(2);
    // Level 1: one plan keeps exactly the load, one is one machine short.
    const counts = hard ? [k + 2, k + 1] : [];
    const adds = 2 + int(3);
    while (counts.length < adds) {
      const n = 2 + int(k + spare + 2);
      if (!counts.includes(n)) counts.push(n);
    }
    const caps = [nowCap * (k + 1 + int(3))];
    if (int(2)) caps.push(nowCap * (2 + int(k)));
    const plans = [
      ...counts.map((count) => ({ kind: 'add', count, cap: nowCap })),
      ...[...new Set(caps)].filter((cap) => cap > nowCap).map((cap) => ({ kind: 'swap', count: 1, cap })),
    ];
    for (let i = plans.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [plans[i], plans[j]] = [plans[j], plans[i]];
    }
    c = {
      id: `scale-plans-seed-${seed}`, tag, rules: [], ask: ASK, nowCap, load, spare,
      noStop: limit === 'stop', sessionInMemory: limit === 'session',
      plans: plans.map((p, i) => ({ id: 'abcdef'[i], ...p })),
    };
    solved = solve(c);
  } while (!solved.answer.length || solved.answer.length === c.plans.length || c.plans.length < 4);
  c.rules = solved.rules;
  return { ...c, board: board(c) };
}
