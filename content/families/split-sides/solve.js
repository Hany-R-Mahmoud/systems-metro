const ASK = 'For each split, say which side, if any, can still commit writes.';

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
  for (const { id, members, a, b } of c.items) {
    const need = Math.floor(members / 2) + 1;
    answer[id] = a >= need ? 'a' : b >= need ? 'b' : 'neither';
  }
  return { answer, rules: ['K818', 'K817'] };
}

export function board(c) {
  return { items: c.items.map((x) => ({ id: x.id, label: `of ${x.members}: A${x.a}, B${x.b}` })) };
}

export function generate(seed, tag = 'split-sides', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const between = (lo, hi) => lo + int(hi - lo + 1);
  const gap = level === 1 ? 1 : 0; // level 1: at least one member stopped in every item
  const make = (target) => {
    if (target === 'half') {
      const members = 2 * between(2, 4);
      const half = members / 2;
      const other = between(1, half - 1);
      return int(2) ? { members, a: half, b: other } : { members, a: other, b: half };
    }
    if (target === 'neither') {
      const members = between(3, 9);
      const most = Math.floor(members / 2);
      const a = between(1, most);
      return { members, a, b: between(1, Math.min(most, members - gap - a)) };
    }
    const members = between(level === 1 ? 5 : 3, 9);
    const big = between(Math.floor(members / 2) + 1, members - 1 - gap);
    const small = between(1, members - big - gap);
    return target === 'a' ? { members, a: big, b: small } : { members, a: small, b: big };
  };
  const targets = ['a', 'b', level === 1 ? 'half' : 'neither'];
  while (targets.length < 6) targets.push(['a', 'b', 'neither'][int(3)]);
  for (let i = targets.length - 1; i > 0; i--) {
    const j = int(i + 1);
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }
  const seen = new Set();
  const items = targets.map((target, i) => {
    let x = make(target);
    // Bounded: a repeated tile is harmless, so give up after 20 redraws.
    for (let tries = 0; tries < 20 && seen.has(`${x.members} ${x.a} ${x.b}`); tries++) x = make(target);
    seen.add(`${x.members} ${x.a} ${x.b}`);
    return { id: `i${i + 1}`, ...x };
  });
  const c = { id: `split-sides-seed-${seed}`, tag, rules: ['K818', 'K817'], ask: ASK, items };
  return { ...c, board: board(c) };
}
