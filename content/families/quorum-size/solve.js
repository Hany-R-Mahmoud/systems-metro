const ASK = 'Set the majority, and how many more members the cluster can lose and still work.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const need = Math.floor(c.members / 2) + 1;
  return { answer: { need, more: c.members - need - c.stopped }, rule: 'K817' };
}

export function generate(seed, tag = 'quorum-size', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  // Level 1: even size from 4 to 24, at least one stopped.
  const members = level === 1 ? 4 + 2 * int(11) : 3 + int(23);
  const spare = members - Math.floor(members / 2) - 1;
  const stopped = level === 1 ? 1 + int(spare) : int(spare + 1);
  return { id: `quorum-size-seed-${seed}`, tag, rules: ['K817'], ask: ASK, members, stopped };
}
