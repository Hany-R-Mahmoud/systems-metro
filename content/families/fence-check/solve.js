const ASK = 'All writes arrive after C took the lock. Sort what the store does with each.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  let seen = c.seen;
  const answer = {};
  for (const { id, by } of c.writes) {
    const number = c.holders[by];
    answer[id] = number >= seen ? 'stored' : 'refused';
    seen = Math.max(seen, number);
  }
  return { answer, rules: ['K823', 'K822'] };
}

export function board(c) {
  return { items: c.writes.map((w, i) => ({ id: w.id, label: `${i + 1}: ${w.by}, number ${c.holders[w.by]}` })) };
}

// An old holder's write is stored before a newer number arrives, and that holder is refused later.
function turns(c) {
  const { answer } = solve(c);
  return ['A', 'B'].some((old) => {
    const mine = c.writes.filter((w) => w.by === old).map((w) => answer[w.id]);
    return mine.includes('stored') && mine.includes('refused');
  });
}

export function generate(seed, tag = 'fence-check', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const n = 3 + int(38);
  const holders = { A: n, B: n + 1, C: n + 2 };
  const seen = n - int(3);
  const writesOf = (list) => list.map((by, i) => ({ id: `w${i + 1}`, by }));
  let writes = null;
  for (let tries = 0; tries < 200 && !writes; tries++) {
    const next = writesOf(Array.from({ length: 5 + int(3) }, () => 'ABC'[int(3)]));
    const results = Object.values(solve({ seen, holders, writes: next }).answer);
    if (!results.includes('stored') || !results.includes('refused')) continue;
    if (level === 1 && !turns({ seen, holders, writes: next })) continue;
    writes = next;
  }
  writes ||= writesOf(['A', 'A', 'B', 'A', 'C', 'B']);
  const c = { id: `fence-check-seed-${seed}`, tag, rules: ['K823', 'K822'], ask: ASK, seen, holders, writes };
  return { ...c, board: board(c) };
}
