const ASK = 'Tap each message the log, sorted by stamp, shows arriving before it was sent.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const error = Object.fromEntries(c.machines.map((m) => [m.id, m.error]));
  const stamps = c.messages.map((m) => [m.sent + error[m.from], m.sent + m.travel + error[m.to]]);
  return { answer: c.messages.filter((_, i) => stamps[i][1] < stamps[i][0]).map((m) => m.id), rule: 'K801', stamps };
}

export function board(c) {
  const clock = (e) => (e === 0 ? 'exact' : `${Math.abs(e)} ms ${e > 0 ? 'fast' : 'slow'}`);
  return {
    clocks: c.machines.map((m) => ({ label: `Clock ${m.id}`, value: clock(m.error) })),
    messages: c.messages.map((m) => ({ id: m.id, label: `${m.id} ${m.from} to ${m.to}`, sub: `sent ${m.sent}, takes ${m.travel}` })),
  };
}

export function generate(seed, tag = 'skew-order', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  // Errors differ from each other and are multiples of 10; travel times end in 5, so no stamps tie.
  const errors = shuffle(Array.from({ length: 17 }, (_, i) => i * 10 - 80)).slice(0, level === 1 ? 3 : 2 + int(2));
  const machines = errors.map((error, i) => ({ id: 'ABC'[i], error }));
  const pairs = machines.flatMap((a) => machines.filter((b) => b !== a).map((b) => ({ from: a.id, to: b.id, gap: a.error - b.error })));
  const ahead = pairs.filter((p) => p.gap > 0);
  const pick = (list) => list[int(list.length)];
  const some = (p) => {
    const near = Math.abs(p.gap) + (int(2) ? 5 : -5);
    return { ...p, travel: int(2) && near > 0 ? near : 5 + 10 * int(10) };
  };
  const early = pick(ahead);
  const late = pick(level === 1 ? ahead : pairs);
  const rows = [
    { ...early, travel: level === 1 ? early.gap - 5 : early.gap - 5 - 10 * int(early.gap / 10) },
    { ...late, travel: Math.max(late.gap, 0) + 5 + (level === 1 ? 0 : 10 * int(3)) },
  ];
  const total = level === 1 ? 6 : 4 + int(3);
  while (rows.length < total) rows.push(some(pick(pairs)));
  const messages = shuffle(rows).map((r, i) => ({ id: `M${i + 1}`, from: r.from, to: r.to, sent: 100 * (i + 1), travel: r.travel }));
  const c = { id: `skew-order-seed-${seed}`, tag, rules: ['K801'], ask: ASK, machines, messages };
  return { ...c, board: board(c) };
}
