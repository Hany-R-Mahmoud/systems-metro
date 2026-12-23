const ASK = 'Count the free lockers: give the number after each event you replay.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const signed = (e) => (e.kind === 'book' ? -e.n : e.n);
// An undo is a new event with the opposite effect of the one it names.
const effect = (events, e) => (e.kind === 'undo' ? -signed(events[e.of - 1]) : signed(e));

function walk(from, events, all) {
  let count = from;
  return events.map((e) => (count += effect(all, e)));
}

export function solve(c) {
  const values = walk(c.snapshot ? c.snapshot.value : c.start, c.events.slice(c.snapshot?.after ?? 0), c.events);
  const rules = ['K1223'];
  if (c.events.some((e) => e.kind === 'undo')) rules.push('K1224');
  if (c.snapshot) rules.push('K1225');
  return { answer: values.map((n) => `v${n}`), rules };
}

// The right values, then what a wrong replay would give, then neighbours.
function tileValues(c, right) {
  const kept = c.events.filter((e, i) => e.kind !== 'undo' && !c.events.some((u) => u.of === i + 1));
  const wrong = [
    ...walk(c.start, kept, c.events), // the undone event never happened
    ...walk(c.start, c.events, c.events), // the snapshot is ignored
    ...(c.snapshot ? walk(c.snapshot.value, c.events, c.events) : []), // old events applied again
  ];
  const values = new Set(right);
  for (const n of wrong) if (n >= 0 && values.size < 8) values.add(n);
  for (let d = 1; values.size < 4; d++) values.add(right[0] + d);
  return [...values].sort((a, b) => a - b);
}

export function generate(seed, tag = 'replay-state', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let c;
  do {
    const start = 6 + int(30);
    const length = level === 1 ? 4 + int(3) : 3 + int(4);
    const events = [];
    for (let i = 0; i < length; i++) {
      const open = events.flatMap((e, j) => (e.kind !== 'undo' && !events.some((u) => u.of === j + 1) ? [j + 1] : []));
      if (open.length && random() < 0.3) events.push({ kind: 'undo', of: open[int(open.length)] });
      else events.push({ kind: random() < 0.65 ? 'book' : 'free', n: 1 + int(6) });
    }
    const after = level === 1 || random() < 0.5 ? 1 + int(length - 1) : 0;
    const snapshot = after ? { after, value: walk(start, events.slice(0, after), events).at(-1) } : null;
    c = { start, snapshot, events };
  } while (walk(c.start, c.events, c.events).some((n) => n < 0)
    // Level 1: an undo after the snapshot of an event from before it.
    || (level === 1 && !c.events.some((e, i) => e.kind === 'undo' && i >= c.snapshot.after && e.of <= c.snapshot.after)));
  const right = solve(c).answer.map((id) => Number(id.slice(1)));
  const lines = c.events.map((e, i) => (e.kind === 'undo' ? `${i + 1}: undo event ${e.of}` : `${i + 1}: ${e.kind} ${e.n}`));
  return {
    id: `replay-state-seed-${seed}`, tag, rules: ['K1223', 'K1224', 'K1225'], ask: ASK, ...c,
    board: {
      values: tileValues(c, right),
      lines,
      snapshot: c.snapshot ? `after event ${c.snapshot.after}: ${c.snapshot.value}` : 'none',
    },
    note: 'A stream to replay.',
  };
}
