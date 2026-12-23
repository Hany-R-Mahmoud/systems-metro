const ASK = 'Put the events in the order every process will agree on.';
const PROCS = ['Dam', 'Mill', 'Pier'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const place = (e) => c.rank.indexOf(e.proc);
  const answer = [...c.events].sort((a, b) => a.stamp - b.stamp || place(a) - place(b)).map((e) => e.id);
  return { answer, rules: ['K805', 'K806'] };
}

export function board(c) {
  return {
    ties: `${c.rank[0]}, then ${c.rank[1]}, then ${c.rank[2]}`,
    tiles: c.events.map((e) => ({ id: e.id, label: `${e.id}: ${e.proc} number ${e.stamp}` })),
  };
}

export function generate(seed, tag = 'lamport-order', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  // Every order of the three names but the alphabetical one at level 1.
  const ranks = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const rank = ranks[level === 1 ? 1 + int(5) : int(6)].map((i) => PROCS[i]);
  const total = level === 1 ? 6 + int(2) : 5 + int(3);
  // Each number goes to one, two or three processes, so no process gets a number twice.
  const sizes = level === 1 ? [3, 2] : [2 + int(2)];
  while (sizes.reduce((a, b) => a + b, 0) < total) sizes.push(1);
  const numbers = shuffle(Array.from({ length: 12 }, (_, i) => i + 1));
  const drawn = sizes.flatMap((size, i) => shuffle([...PROCS]).slice(0, size).map((proc) => ({ proc, stamp: numbers[i] })));
  const events = shuffle(drawn).map((e, i) => ({ id: 'abcdefg'[i], ...e }));
  // The tiles must not already lie in the right order.
  if (solve({ rank, events }).answer.join('') === events.map((e) => e.id).join('')) {
    [events[0], events[1]] = [{ ...events[1], id: 'a' }, { ...events[0], id: 'b' }];
  }
  const c = { id: `lamport-order-seed-${seed}`, tag, rules: ['K805', 'K806'], ask: ASK, rank, events };
  return { ...c, board: board(c) };
}
