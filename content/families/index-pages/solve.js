const ASK = 'Set the pages each way reads. Is the index way the smaller one?';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const scan = Math.ceil(c.rows / c.rowsPerPage);
  const index = c.levels + c.matches;
  return { answer: { parts: [{ scan, index }], flags: { fewer: index < scan } }, rules: ['K503', 'K504', 'K505'] };
}

export function generate(seed, tag = 'index-pages', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const rowsPerPage = [20, 25, 40, 50, 80, 100][int(6)];
  const levels = 2 + int(3);
  const scan = 6 + int(95);
  let matches;
  if (level) matches = scan - levels - 2 + int(5);
  // Half of the plain cases have few matches, half have nearly as many as there are pages.
  else matches = random() < 0.5 ? 1 + int(Math.ceil(scan / 2)) : scan - int(3);
  matches = Math.min(scan, Math.max(1, matches));
  const spare = level || random() < 0.5 ? 1 + int(rowsPerPage - 1) : rowsPerPage;
  const rows = (scan - 1) * rowsPerPage + spare;
  return { id: `index-pages-seed-${seed}`, tag, rules: ['K503', 'K504', 'K505'], ask: ASK, rows, rowsPerPage, levels, matches };
}
