const ASK = "After these writes, set the B-tree's page writes and the LSM-tree's files and leftovers.";

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const left = c.writes % c.memtableHolds;
  return { answer: { pages: c.writes, files: (c.writes - left) / c.memtableHolds, left }, rules: ['K518', 'K519'] };
}

export function generate(seed, tag = 'engine-write', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let writes;
  let memtableHolds;
  if (level) {
    // One short of or one over a whole number of memory tables, at most 40 writes.
    memtableHolds = 4 + int(7);
    const tables = 2 + int(Math.floor(39 / memtableHolds) - 1);
    writes = tables * memtableHolds + (int(2) ? 1 : -1);
  } else {
    memtableHolds = 3 + int(8);
    writes = memtableHolds + 1 + int(40 - memtableHolds);
  }
  return { id: `engine-write-seed-${seed}`, tag, rules: ['K518', 'K519'], ask: ASK, writes, memtableHolds };
}
