const ASK = 'The link is cut. Sort each read by what the client gets.';
const RULES = ['K622', 'K623', 'K624'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const total = c.sides.flat().length;
  const get = (copy) => {
    const side = c.sides.findIndex((s) => s.includes(copy));
    if (c.store === 'majority') return c.sides[side].length * 2 > total ? 'latest' : 'refused';
    return side === c.writeSide ? 'latest' : 'old';
  };
  const answer = Object.fromEntries(c.reads.map((r) => [r.id, get(r.copy)]));
  return { answer, rules: ['K622', c.store === 'majority' ? 'K623' : 'K624'] };
}

export function generate(seed, tag = 'partition-answer', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const store = random() < 0.5 ? 'majority' : 'available';
  const shapes = !level ? [[3, 2], [2, 3], [4, 1], [1, 4]]
    : store === 'majority' ? [[3, 3], [2, 2, 1], [1, 2, 2], [2, 1, 2]]
      : [[2, 2, 1], [3, 1, 1], [1, 3, 2], [2, 2, 2]];
  const sizes = shapes[int(shapes.length)];
  const total = sizes.reduce((a, b) => a + b, 0);
  const copies = shuffle(Array.from({ length: total }, (_, i) => i + 1));
  const sides = sizes.map((size) => copies.splice(0, size).sort((a, b) => a - b));
  const majority = sizes.findIndex((s) => s * 2 > total);
  const writeSide = store === 'available' ? int(sides.length) : majority < 0 ? null : majority;
  // one read on every side, then more up to the drawn number
  const first = sides.map((side) => side[int(side.length)]);
  const rest = shuffle(sides.flat().filter((copy) => !first.includes(copy)));
  const size = 4 + int(total - 3);
  const reads = [...first, ...rest].slice(0, size).sort((a, b) => a - b).map((copy) => ({ id: `r${copy}`, copy }));

  const nodes = [];
  const links = [];
  sides.forEach((side, col) => side.forEach((copy, row) => {
    nodes.push({ id: `c${copy}`, piece: 'replica', label: `Copy ${copy}`, at: [col, row] });
    if (row) links.push({ from: `c${side[row - 1]}`, to: `c${copy}` });
  }));
  const zones = sides.map((side, i) => ({ id: `side-${'abc'[i]}`, label: `Side ${'ABC'[i]}`, nodes: side.map((copy) => `c${copy}`) }));
  const write = writeSide === null ? 'tried after the split' : `reached all of side ${'ABC'[writeSide]}`;
  return { id: `partition-answer-seed-${seed}`, tag, rules: RULES, ask: ASK, store, sides, writeSide, reads, board: { nodes, links, zones, write } };
}
