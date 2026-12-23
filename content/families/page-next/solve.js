const ASK = 'Put the rows of page 2 in order. Leave the other rows unused.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const now = [...c.added, ...c.list.filter((row) => !c.removed.includes(row))];
  // Ids fall down the list, so "after the cursor" means "smaller than it".
  const from = c.method === 'offset' ? c.pageSize : now.findIndex((row) => row < c.list[c.pageSize - 1]);
  const page = from < 0 ? [] : now.slice(from, from + c.pageSize);
  return { answer: page.map((row) => `r${row}`), rules: [c.method === 'offset' ? 'K212' : 'K213'] };
}

export function generate(seed, tag = 'page-next', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const words = (rows) => rows.join(', ') || 'none';

  for (;;) {
    const method = int(2) ? 'offset' : 'cursor';
    const pageSize = level === 1 ? 3 : 2 + int(2);
    const length = 2 * pageSize + int(level === 1 ? 2 : 9 - 2 * pageSize);
    let row = 20 + int(60);
    const list = Array.from({ length }, () => (row -= int(4) ? 1 : 2));
    const count = level === 1 ? 1 + int(8 - length) : int(Math.min(3, 8 - length) + 1);
    const added = Array.from({ length: count }, (_, i) => list[0] + count - i);
    const removed = (level === 1
      ? [shuffle(list.slice(0, pageSize))[0], ...shuffle(list.slice(pageSize)).slice(0, int(2))]
      : shuffle(list).slice(0, int(3))).sort((a, b) => b - a);
    if (!added.length && !removed.length) continue;
    const c = { id: `page-next-seed-${seed}`, tag, ask: ASK, pageSize, list, added, removed, method };
    const { answer, rules } = solve(c);
    if (answer.length !== pageSize) continue;
    if (level === 1 && answer.join() === list.slice(pageSize, 2 * pageSize).map((r) => `r${r}`).join()) continue;
    const board = { added: words(added), removed: words(removed), tiles: shuffle([...added, ...list]) };
    return { ...c, rules, board };
  }
}
