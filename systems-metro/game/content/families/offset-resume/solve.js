const GROUPS = [['mail', 'Mail'], ['audit', 'Audit']];
const ONE = 'A consumer of this group dies. Tap any messages its replacement handles a second time.';
const TWO = 'A consumer dies in each group. Tap any messages each replacement handles a second time.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const parts = c.parts.map((part) => {
    const g = c.groups.find((x) => x.id === part.group);
    return Array.from({ length: g.done - g.committed + 1 }, (_, i) => `r${g.committed + i}`);
  });
  return { answer: { parts }, rules: ['K715', 'K727'] };
}

export function generate(seed, tag = 'offset-resume', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const records = int(8, 12);
  const offsets = Array.from({ length: records }, (_, i) => i);
  // Level 1: one group has finished nothing past its commit, the other has.
  const empty = level ? int(0, 1) : -1;
  const groups = GROUPS.map(([id, name], i) => {
    const committed = int(1, records - 2);
    const past = i === empty ? 0 : int(level ? 1 : 0, Math.min(4, records - committed));
    return { id, name, committed, done: committed - 1 + past };
  });
  const lost = level ? groups : [groups[int(0, 1)]];
  const parts = lost.map((g) => ({ group: g.id, label: `${g.name} group` }));
  return { id: `offset-resume-seed-${seed}`, tag, rules: ['K715', 'K727'], ask: level ? TWO : ONE, offsets, groups, parts };
}
