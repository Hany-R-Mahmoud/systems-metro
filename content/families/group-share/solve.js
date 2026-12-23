const ASK = 'For each group, set the most partitions one consumer holds, and how many consumers hold none.';
const NAMES = [['search', 'Search'], ['audit', 'Audit']];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = {};
  for (const g of c.groups) {
    const left = g.members - g.stopped;
    answer[`${g.id}-busiest`] = Math.ceil(c.partitions / left);
    answer[`${g.id}-idle`] = Math.max(0, left - c.partitions);
  }
  return { answer, rules: ['K713', 'K714'] };
}

export function generate(seed, tag = 'group-share', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const partitions = level ? int(12, 24) : int(3, 12);
  const crowded = level ? int(0, 1) : -1;
  const groups = NAMES.map(([id, name], i) => {
    const stopped = level ? int(1, 2) : int(0, 1);
    const left = i === crowded ? partitions + int(1, 4) : level ? int(2, 11) : int(2, 14) - stopped;
    const members = Math.max(1, left) + stopped;
    const says = `${members} consumer${members > 1 ? 's' : ''}${stopped ? `, ${stopped} stopped` : ''}`;
    return { id, name, members, stopped, says };
  });
  // Each start is a value the dial can never answer: at least 1 busy partition, fewer idle than members.
  const dials = groups.flatMap((g) => [
    { id: `${g.id}-busiest`, label: `${g.name}: most held`, start: 0 },
    { id: `${g.id}-idle`, label: `${g.name}: with none`, start: g.members },
  ]);
  return { id: `group-share-seed-${seed}`, tag, rules: ['K713', 'K714'], ask: ASK, partitions, groups, dials };
}
