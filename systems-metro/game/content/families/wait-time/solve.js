const ASK = 'Set the reply time with all up. Does it still work with the named one down?';
const LABELS = ['Stock', 'Pay', 'Mail', 'Stats', 'Audit', 'Search', 'Points', 'Seats'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const replyMs = c.calls.reduce((sum, x) => sum + (x.waits ? x.ms : c.sendMs), c.ownMs);
  const works = !c.calls.find((x) => x.id === c.down).waits;
  return { answer: { parts: [{ replyMs }], flags: { works } }, rules: ['K1210', 'K1211'] };
}

export function board(c, start = 0) {
  const nodes = [
    { id: 'app', piece: 'service', label: 'Checkout', at: [0, 1] },
    ...c.calls.map((x, i) => ({ id: x.id, piece: 'service', label: x.label, tag: `${x.ms} ms`, at: [1, i] })),
  ];
  const links = c.calls.map((x) => (
    { from: 'app', to: x.id, label: x.waits ? 'wait' : 'message', dashed: !x.waits }));
  return {
    start: { replyMs: start },
    down: c.calls.find((x) => x.id === c.down).label,
    own: `${c.ownMs} ms`,
    send: `${c.sendMs} ms`,
    nodes,
    links,
  };
}

export function generate(seed, tag = 'wait-time', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const five = (min, max) => 5 * (min / 5 + int((max - min) / 5 + 1));
  const left = [...LABELS];
  const count = level === 1 ? 4 : 2 + int(3);
  let calls;
  const sent = () => calls.filter((x) => !x.waits).length;
  const picked = Array.from({ length: count }, () => left.splice(int(left.length), 1)[0]);
  do {
    calls = picked.map((label) => ({ id: label.toLowerCase(), label, ms: five(20, 400), waits: random() < 0.5 }));
  } while (sent() < (level === 1 ? 2 : 1) || sent() === count);
  const c = {
    id: `wait-time-seed-${seed}`, tag, rules: ['K1210', 'K1211'], ask: ASK,
    ownMs: five(10, 60), sendMs: five(5, 15), calls, down: calls[int(count)].id,
  };
  const { replyMs } = solve(c).answer.parts[0];
  let start;
  do start = five(0, 1000); while (start === replyMs);
  return { ...c, board: board(c, start) };
}
