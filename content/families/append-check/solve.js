const ASK = 'One tile per append, in order: what does the store do?';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  let version = c.version;
  const answer = c.appends.map(({ read }) => {
    if (read !== version) return 'rejected';
    version++;
    return 'appended';
  });
  return { answer, rule: 'K1226', versionAfter: version };
}

export function generate(seed, tag = 'append-check', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let c;
  let answer;
  // Both outcomes. Level 1: five appends, two of them read after an earlier one went in.
  do {
    const version = 1 + int(40);
    let now = version;
    const appends = Array.from({ length: level === 1 ? 5 : 3 + int(3) }, (_, i) => {
      // A writer can only have read a version that already existed.
      const read = random() < 0.55 ? now : Math.max(0, now - 1 - int(2));
      if (read === now) now++;
      return { writer: 'ABCDE'[i], read };
    });
    c = { version, appends };
    answer = solve(c).answer;
  } while (!answer.includes('appended') || !answer.includes('rejected')
    || (level === 1 && c.appends.filter((a) => a.read > c.version).length < 2));
  return { id: `append-check-seed-${seed}`, tag, rules: ['K1226'], ask: ASK, ...c, note: 'Writers on one stream.' };
}
