const ASK = 'Sort each read by the value it returns.';
const NODES = ['leader', 'f1', 'f2', 'f3'];
const RULES = ['K605', 'K609'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lagOf = (c, node) => (node === 'leader' ? 0 : c.lags[node]);
const binIds = (c) => (c.writes.length === 1 ? ['old', 'new'] : ['v0', 'v1', 'v2']);

export function solve(c) {
  const ids = binIds(c);
  const answer = {};
  for (const r of c.reads) answer[r.id] = ids[c.writes.filter((w) => w + lagOf(c, r.node) < r.atMs).length];
  return { answer, rules: RULES };
}

export function board(c) {
  const labels = c.writes.length === 1
    ? { old: 'Old value', new: 'New value' }
    : { v0: 'Start value', v1: 'First write', v2: 'Second write' };
  return {
    writes: c.writes.length === 1 ? 'one, at 0 ms; shown at once' : `at 0 and ${c.writes[1]} ms; shown at once`,
    bins: binIds(c).map((id) => ({ id, label: labels[id] })),
    items: c.reads.map((r) => ({ id: r.id, label: `${r.node === 'leader' ? 'Leader' : r.node.toUpperCase()} at ${r.atMs} ms` })),
  };
}

export function generate(seed, tag = 'stale-read', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const between = (lo, hi) => lo + int(hi - lo + 1);
  let c;
  let ok;
  do {
    const lags = { f1: 10 * between(1, 90), f2: 10 * between(1, 90), f3: 10 * between(1, 90) };
    const writes = level === 1 ? [0, 10 * between(5, 60)] : [0];
    const reads = [];
    const count = level === 1 ? between(5, 7) : between(4, 7);
    // Level 1: the first read falls between the second write and the moment its follower shows it.
    if (level === 1) {
      const node = NODES[between(1, 3)];
      reads.push({ node, atMs: writes[1] + between(1, lags[node] - 1) });
    }
    while (reads.length < count) {
      const node = NODES[int(4)];
      const near = writes[int(writes.length)] + lags[NODES[between(1, 3)]] + between(-25, 25);
      const atMs = int(2) ? Math.max(1, near) : between(1, 1200);
      if (!reads.some((r) => r.node === node && r.atMs === atMs)) reads.push({ node, atMs });
    }
    reads.sort((a, b) => a.atMs - b.atMs);
    c = { id: `stale-read-seed-${seed}`, tag, rules: RULES, ask: ASK, lags, writes, reads: reads.map((r, i) => ({ id: `r${i + 1}`, ...r })) };
    ok = !reads.some((r) => writes.some((w) => w + lagOf(c, r.node) === r.atMs))
      && new Set(Object.values(solve(c).answer)).size === binIds(c).length;
  } while (!ok);
  return { ...c, board: board(c) };
}
