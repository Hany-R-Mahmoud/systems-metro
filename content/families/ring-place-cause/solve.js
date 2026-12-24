// Cause step of K617 and K618: place a new node so it relieves the full one and moves few keys.
const BELIEF = 'A new node placed just past the full node takes over some of its keys.';
const RULES = ['K617', 'K618'];
const ASK = 'Place node D: the full node stays within its limit and no more keys move than allowed.';
const RING = 100;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function owner(nodes, spot) {
  const ring = [...nodes].sort((a, b) => a.pos - b.pos);
  return (ring.find((n) => n.pos > spot) ?? ring[0]).id;
}

const taken = (c) => [...c.nodes.map((n) => n.pos), ...c.keys];
const joined = (c, at) => [...c.nodes, { id: 'd', pos: at }];

export function judge(c, answer) {
  const at = answer?.at;
  if (!Number.isInteger(at) || at < 0 || at >= RING) return { correct: false };
  if (taken(c).includes(at)) return { correct: false, notes: ['D cannot sit on a node or a key.'] };
  const after = c.keys.map((k) => owner(joined(c, at), k));
  const held = after.filter((id) => id === c.full).length;
  const moved = after.filter((id) => id === 'd').length;
  const notes = [
    `Node ${c.full.toUpperCase()} holds ${held} ${held === 1 ? 'key' : 'keys'}, at most ${c.max} allowed.`,
    `${moved} ${moved === 1 ? 'key moves' : 'keys move'}, at most ${c.move} allowed.`,
  ];
  return { correct: held <= c.max && moved <= c.move, held, moved, notes };
}

const spots = (c) => Array.from({ length: RING }, (_, at) => ({ at })).filter((a) => judge(c, a).correct);

function justPast(c) {
  let at = c.nodes.find((n) => n.id === c.full).pos;
  while (taken(c).includes(at)) at = (at + 1) % RING;
  return { at };
}

export function solve(c) {
  const right = spots(c);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: justPast(c) },
    extremes: [{ at: 0 }, { at: RING - 1 }],
    rules: RULES,
  };
}

export const accepts = (c) => spots(c);

// D takes its place on the ring, between the node before it and the node after it.
function joining(c, at) {
  const ring = [...c.nodes].sort((x, y) => x.pos - y.pos);
  const next = owner(c.nodes, at);
  const before = ring.at(ring.findIndex((n) => n.id === next) - 1).id;
  return {
    board: { token: 'd', links: [[before, 'd'], ['d', next]], drop: [[before, next]], badges: { d: `at ${at}` } },
    note: `D joins at ${at}, between ${before.toUpperCase()} and ${next.toUpperCase()}`,
  };
}

export function replay(c, answer) {
  const at = answer?.at ?? 0;
  const nodes = joined(c, at);
  const held = { a: 0, b: 0, c: 0, d: 0 };
  const badges = () => Object.fromEntries(Object.entries(held).map(([id, n]) => [id, `${n} ${n === 1 ? 'key' : 'keys'}`]));
  const frames = taken(c).includes(at) ? [] : [joining(c, at)];
  frames.push(...c.keys.map((key, i) => {
    const id = owner(nodes, key);
    held[id]++;
    return { at: i, board: { token: id, badges: badges() }, note: `Key at ${key} goes to ${id.toUpperCase()}` };
  }));
  frames.push({
    board: { badges: badges() },
    note: taken(c).includes(at) ? 'D cannot sit on a node or a key'
      : `${c.full.toUpperCase()} holds ${held[c.full]} of ${c.max}; ${held.d} of ${c.move} ${c.move === 1 ? 'key' : 'keys'} moved`,
  });
  return frames;
}

export function generate(seed, tag = 'ring-place-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 20000; tries++) {
    const posns = [int(RING), int(RING), int(RING)].sort((a, b) => a - b);
    if (posns.some((p, i) => (posns[(i + 1) % 3] - p + RING) % RING < 20)) continue;
    const nodes = posns.map((pos, i) => ({ id: 'abc'[i], pos }));
    // Level 1: the full node's stretch runs past 99 to 0.
    const which = hard ? 0 : int(3);
    const end = posns[which];
    const start = posns[(which + 2) % 3];
    const length = (end - start + RING) % RING;
    const inStretch = (key) => (key - start + RING) % RING < length;
    const count = hard ? 5 + int(3) : 4 + int(3);
    const size = count + 2 + int(3);
    const keys = new Set();
    while (keys.size < count) {
      const key = (start + 1 + int(length - 1)) % RING;
      keys.add(key);
    }
    while (keys.size < size) {
      const key = int(RING);
      if (!inStretch(key) && !posns.includes(key)) keys.add(key);
    }
    const max = 2 + int(count - 2);
    const move = count - max + (hard ? 0 : 1 + int(2));
    if (move > max || move >= count) continue;
    const c = { nodes, keys: [...keys].sort((a, b) => a - b), full: 'abc'[which], max, move };
    // The dial starts at 0, so 0 may not be a right answer.
    const right = spots(c).length;
    if (!right || right > (hard ? 12 : 30) || judge(c, { at: 0 }).correct) continue;
    const board = { nodes: nodes.map((n) => `${n.id.toUpperCase()} ${n.pos}`).join(' · '), full: c.full.toUpperCase() };
    return { id: `ring-place-cause-seed-${seed}`, tag, rules: RULES, ask: ASK, ...c, board };
  }
  throw new Error(`ring-place-cause: no case for seed ${seed}`);
}
