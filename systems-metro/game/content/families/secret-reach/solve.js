// In the order secrets flow: an arrow only goes from an earlier holder to a later part, so there are no loops.
const PARTS = [
  ['web', 'service', 'Web shop'],
  ['report', 'worker', 'Report job'],
  ['image', 'worker', 'Image worker'],
  ['mail', 'service', 'Mail service'],
  ['config', 'store', 'Config store'],
  ['orders', 'database', 'Orders DB'],
  ['payroll', 'database', 'Payroll DB'],
  ['backups', 'store', 'Backups'],
  ['queue', 'queue', 'Job queue'],
];
const HOLDERS = 5; // the first five parts may hold secrets

// Items that come grouped by answer, or in a repeating turn, give the answer away.
function telling(seq) {
  const kinds = new Set(seq).size;
  if (kinds < 2 || kinds === seq.length || seq.length < 4) return false;
  return seq.filter((x, i) => i && x !== seq[i - 1]).length === kinds - 1 || seq.every((x, i) => x === seq[i % kinds]);
}

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Arrows from the taken part to each part it reaches.
function hops(holds, taken) {
  const far = new Map([[taken, 0]]);
  for (const [id, n] of far) {
    for (const [from, to] of holds) if (from === id && !far.has(to)) far.set(to, n + 1);
  }
  return far;
}

export function solve({ nodes, holds, taken }) {
  const far = hops(holds, taken);
  return {
    answer: nodes.filter((n) => n.id !== taken && far.has(n.id)).map((n) => n.id),
    rule: 'K1132',
  };
}

export function generate(seed, tag = 'secret-reach', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let nodes;
  let holds;
  let taken;
  let done = false;
  while (!done) {
    const pool = [...PARTS];
    const size = 5 + int(3);
    while (pool.length > size) pool.splice(int(pool.length), 1);
    nodes = pool.map(([id, piece, label]) => ({ id, piece, label }));
    const holders = pool.filter((p) => PARTS.indexOf(p) < HOLDERS).map(([id]) => id);
    const at = (id) => PARTS.findIndex((p) => p[0] === id);
    const pairs = holders.flatMap((from) => nodes.filter((n) => at(n.id) > at(from)).map((n) => [from, n.id]));
    const wanted = size - 1 + int(2);
    holds = [];
    while (holds.length < wanted && pairs.length) holds.push(...pairs.splice(int(pairs.length), 1));
    taken = holders[int(holders.length)];
    if (!taken) continue;
    const far = hops(holds, taken);
    // Something is reached, something is not, and level 1 has a chain of three arrows.
    done = far.size > 1 && far.size < size && (level !== 1 || Math.max(...far.values()) >= 3);
  }
  // Only the pickable list is reordered; the diagram keeps its layout.
  const others = nodes.filter((n) => n.id !== taken);
  const far = hops(holds, taken);
  while (telling(others.map((n) => far.has(n.id)))) {
    for (let i = others.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [others[i], others[j]] = [others[j], others[i]];
    }
  }
  return {
    id: `secret-reach-seed-${seed}`, tag, rules: ['K1132'],
    ask: `The thief controls ${nodes.find((n) => n.id === taken).label}. Tap everything they can get into.`,
    nodes, holds, taken,
    board: {
      nodes: nodes.map((n) => (n.id === taken ? { ...n, tag: 'taken' } : n)),
      others,
    },
  };
}
