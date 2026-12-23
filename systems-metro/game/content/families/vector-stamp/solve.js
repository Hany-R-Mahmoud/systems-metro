const ASK = 'Set the vector clock of each of the two events.';
const PROCS = ['Dam', 'Mill', 'Pier'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const tick = (vector, proc) => vector.map((n, i) => n + (PROCS[i] === proc ? 1 : 0));
const receive = (vector, proc, message) => tick(vector, proc).map((n, i) => Math.max(n, message[i]));

export function solve(c) {
  const sent = tick(c.clocks[c.from], c.from);
  let results;
  if (c.via) {
    const middle = receive(c.clocks[c.via], c.via, sent);
    results = { m: middle, f: receive(c.clocks[c.to], c.to, tick(middle, c.via)) };
  } else {
    results = { s: sent, r: receive(c.clocks[c.to], c.to, sent) };
  }
  const answer = {};
  for (const [key, vector] of Object.entries(results)) PROCS.forEach((p, i) => { answer[`${key}-${p}`] = vector[i]; });
  return { answer, rule: 'K807' };
}

export function board(c) {
  const show = (vector) => `[${vector.join(',')}]`;
  const names = c.via ? { m: `${c.via} receive`, f: `${c.to} receive` } : { s: 'Send', r: 'Receive' };
  const holds = (c.via ? [c.via, c.to] : PROCS).map((p) => ({ label: `${p} holds`, value: show(c.clocks[p]) }));
  const steps = c.via
    ? [`${c.from} sends to ${c.via}`, `${c.via} receives`, `${c.via} sends to ${c.to}`, `${c.to} receives`]
    : [`${c.from} sends to ${c.to}`, `${c.to} receives`];
  return {
    facts: c.via ? [{ label: `${c.from}'s message has`, value: show(tick(c.clocks[c.from], c.from)) }, ...holds] : holds,
    strip: steps.map((label) => ({ label })),
    // A dial whose answer is 0 starts at 1.
    dials: Object.entries(solve(c).answer).map(([id, n]) => ({ id, label: `${names[id[0]]}: ${id.slice(2)} count`, start: n ? 0 : 1 })),
  };
}

export function generate(seed, tag = 'vector-stamp', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  // Nobody knows more about a process than that process itself.
  const own = PROCS.map(() => 1 + int(9));
  const clocks = Object.fromEntries(PROCS.map((p, i) => [p, own.map((n, j) => (i === j ? n : int(n + 1)))]));
  const order = [...PROCS];
  const [from, second, third] = [0, 1, 2].map(() => order.splice(int(order.length), 1)[0]);
  const route = level === 1 ? { from, via: second, to: third } : { from, to: second };
  const c = { id: `vector-stamp-seed-${seed}`, tag, rules: ['K807'], ask: ASK, clocks, ...route };
  return { ...c, board: board(c) };
}
