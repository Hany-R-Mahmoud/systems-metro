const ASK = 'Put what really happens in time order, then add what the next read gets.';
const NOTE = 'Simplified: each step takes effect at once, at the moment it ends.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const { saveMs, deleteMs } = c.writer;
  const { startMs, checkMs, loadMs, fillMs } = c.reader;
  const deleteFirst = c.writerOrder === 'delete-then-save';
  const saved = deleteFirst ? deleteMs + saveMs : saveMs;
  const dropped = deleteFirst ? deleteMs : saveMs + deleteMs;
  const check = startMs + checkMs;
  // A hit needs a copy from the start that the writer has not deleted yet.
  const hit = c.cachedAtStart && check < dropped;
  const load = check + loadMs;
  const fill = load + fillMs;
  const steps = [['save', saved], ['drop', dropped], ['check', check], ...(hit ? [] : [['load', load], ['fill', fill]])]
    .map(([step, endsAtMs]) => ({ step, endsAtMs }))
    .sort((a, b) => a.endsAtMs - b.endsAtMs);
  // The next read is old only if the reader cached an old value after the delete.
  const stale = !hit && load < saved && fill > dropped;
  const nextRead = stale ? 'old' : 'new';
  let rule = 'K3';
  if (stale) rule = deleteFirst && load > dropped ? 'K411' : 'K412';
  return { answer: [...steps.map((s) => s.step), `next-${nextRead}`], rule, hit, nextRead, steps };
}

export function generate(seed, tag = 'update-race', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (min, max) => min + Math.floor(random() * (max - min + 1));
  // Picked first, so stale reads, fresh misses and hits all come up often.
  const want = ['stale', 'fresh', 'hit'][int(0, level === 1 ? 1 : 2)];
  for (;;) {
    const writerOrder = random() < 0.5 ? 'save-then-delete' : 'delete-then-save';
    const cachedAtStart = want === 'hit' || random() < 0.5;
    const writer = { saveMs: int(10, 40), deleteMs: int(3, 20) };
    const reader = { startMs: int(0, 30), checkMs: int(2, 6), loadMs: int(3, 25), fillMs: int(2, 40) };
    // The reader has to overlap the writer.
    if (reader.startMs >= writer.saveMs + writer.deleteMs) continue;
    const writerSteps = [
      { label: 'save to database', sub: `${writer.saveMs} ms` },
      { label: 'delete cached key', sub: `${writer.deleteMs} ms` },
    ];
    if (writerOrder === 'delete-then-save') writerSteps.reverse();
    const c = {
      id: `update-race-seed-${seed}`, tag, rules: ['K3', 'K411', 'K412'], ask: ASK,
      writerOrder, cachedAtStart, writer, reader, board: { writerSteps }, note: NOTE,
    };
    const { hit, nextRead, steps } = solve(c);
    const got = hit ? 'hit' : nextRead === 'old' ? 'stale' : 'fresh';
    if (got !== want || new Set(steps.map((s) => s.endsAtMs)).size !== steps.length) continue;
    // Level 1: the reader always reads the old value, and fills within 3 ms of the delete.
    const ends = Object.fromEntries(steps.map((s) => [s.step, s.endsAtMs]));
    if (level === 1 && !(!hit && ends.load < ends.save && Math.abs(ends.fill - ends.drop) <= 3)) continue;
    return c;
  }
}
