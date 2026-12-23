const ASK = 'Put what happens in order, through the restart, and end with what the row reads.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The page writer flushes the log first; the reply takes 2 ms after success may be reported.
function times(c) {
  const flush = Math.min(c.flushMs, c.pageMs);
  return { flush, ok: (c.mode === 'sync' ? flush : c.changeMs) + 2 };
}

const rulesOf = (c) => [c.mode === 'sync' ? 'K527' : 'K529', 'K528', ...(c.pageMs < c.flushMs ? ['K526'] : [])];

export function solve(c) {
  const t = times(c);
  // Listed so that the stable sort keeps the flush before the page when both fall at one time.
  const planned = [['change', c.changeMs], ['flush', t.flush], ['page', c.pageMs], ['ok', t.ok]];
  const done = planned.filter(([, at]) => at < c.crashMs).sort((a, b) => a[1] - b[1]).map(([step]) => step);
  return { answer: [...done, 'crash', 'redo', done.includes('flush') ? 'new' : 'old'], rules: rulesOf(c) };
}

export function generate(seed, tag = 'wal-commit', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  for (;;) {
    const changeMs = 1 + int(3);
    const c = {
      mode: int(2) ? 'sync' : 'async',
      changeMs,
      flushMs: changeMs + 1 + int(16),
      pageMs: changeMs + 1 + int(20),
      crashMs: changeMs + 1 + int(24),
    };
    const t = times(c);
    if (c.flushMs === c.pageMs || t.ok === t.flush || t.ok === c.pageMs) continue;
    if ([c.flushMs, c.pageMs, t.ok].includes(c.crashMs)) continue;
    // No rule says when an async reply leaves, so never show the flush ahead of it.
    if (c.mode === 'async' && t.flush < t.ok) continue;
    if (level && c.mode === 'sync' && c.pageMs > c.flushMs) continue;
    if (level && Math.abs(c.crashMs - t.flush) !== 1 && Math.abs(c.crashMs - t.ok) !== 1) continue;
    return { id: `wal-commit-seed-${seed}`, tag, rules: rulesOf(c), ask: ASK, ...c };
  }
}
