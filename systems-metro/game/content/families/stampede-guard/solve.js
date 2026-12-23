const ASK = 'Set the database reads, the callers that wait for an answer and the old answers for this burst.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  // Callers at or after the refill get the new value and count nowhere.
  const got = (atMs) => {
    if (atMs >= c.loadMs) return 'new';
    if (c.guard === 'none') return 'read';
    if (c.guard === 'serve-stale') return 'old';
    if (atMs === 0) return 'read';
    return c.loadMs - atMs > c.waitLimitMs ? 'wait-then-read' : 'wait';
  };
  const callers = c.arrivalsMs.map((atMs) => ({ atMs, got: got(atMs) }));
  const count = (...kinds) => callers.filter((x) => kinds.includes(x.got)).length;
  const answer = {
    // Serve-stale has one background refresh, whoever arrives.
    reads: c.guard === 'serve-stale' ? 1 : count('read', 'wait-then-read'),
    waits: count('read', 'wait', 'wait-then-read'),
    old: count('old'),
  };
  let rule = 'K413';
  if (c.guard === 'serve-stale') rule = 'K416';
  if (c.guard === 'lock') rule = count('wait-then-read') ? 'K415' : 'K414';
  return { answer, rule, callers };
}

export function generate(seed, tag = 'stampede-guard', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  const guard = hard ? ['lock', 'serve-stale'][int(2)] : ['none', 'lock', 'serve-stale'][int(3)];
  // At least 100 (150 at level 1), so there are enough distinct arrival times before the refill for any size.
  const loadMs = hard ? 150 + 10 * int(26) : 100 + 10 * int(31);
  // Level 1: one caller waits exactly the limit and an earlier one waits longer.
  const atLimit = hard ? 20 + 10 * int(loadMs / 10 - 3) : 0;
  const waitLimitMs = hard ? loadMs - atLimit : 10 * (1 + int(loadMs / 10));
  const size = hard ? 10 + int(3) : 3 + int(8);
  // At least two callers before the refill and at least one at or after it.
  const late = 1 + int(Math.min(3, size - 2));
  const times = new Set([0]);
  // Level 1 also has a caller at the very moment the new value is cached.
  if (hard) {
    if (guard === 'lock') times.add(atLimit).add(10 * (1 + int(atLimit / 10 - 1)));
    while (times.size < size - late) times.add(10 * (1 + int(loadMs / 10 - 1)));
    times.add(loadMs);
  }
  while (times.size < size - late) times.add(10 * (1 + int(loadMs / 10 - 1)));
  while (times.size < size) times.add(loadMs + 10 * int(12));
  const boardNote = {
    none: 'No guard',
    lock: `A wait longer than ${waitLimitMs} ms gives up and reads the database`,
    'serve-stale': 'The old copy is served while one refresh runs',
  }[guard];
  return {
    id: `stampede-guard-seed-${seed}`, tag, rules: ['K413', 'K414', 'K415', 'K416'], ask: ASK,
    guard, loadMs, ...(guard === 'lock' && { waitLimitMs }),
    arrivalsMs: [...times].sort((a, b) => a - b), board: { guardNote: boardNote },
  };
}
