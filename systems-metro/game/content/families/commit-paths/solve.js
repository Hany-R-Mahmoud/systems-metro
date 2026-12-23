const ASK = 'For each participant, put what it says, if anything, then how it ends.';
const CAN = { yes: 'can commit', no: 'cannot commit', silent: 'no answer in time' };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const commit = c.participants.every((p) => p.can === 'yes');
  const parts = c.participants.map((p, i) => {
    if (p.can !== 'yes') return p.can === 'no' ? ['no', 'aborts'] : ['aborts'];
    const told = c.toldBeforeFail === null || i < c.toldBeforeFail;
    return ['prepared', !told ? 'waits' : commit ? 'commits' : 'aborts'];
  });
  const rules = ['K824', 'K825'];
  if (c.participants.some((p) => p.can === 'no')) rules.push('K830');
  if (c.toldBeforeFail !== null) rules.push('K826');
  return { answer: { parts }, commit, rules };
}

export function board(c) {
  const told = c.participants.slice(0, c.toldBeforeFail ?? 0).map((p) => p.id.toUpperCase()).join(', ');
  return {
    facts: [
      ...c.participants.map((p) => ({ label: p.id.toUpperCase(), value: CAN[p.can] })),
      { label: 'Coordinator', value: c.toldBeforeFail === null ? 'stays up' : `fails, told ${told || 'no one'}${told ? ' only' : ''}` },
      { label: 'In this game', value: 'no peer talk; free to abort alone, it does' },
    ],
    parts: c.participants.map((p) => ({ label: p.id.toUpperCase() })),
  };
}

export function generate(seed, tag = 'commit-paths', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const count = level === 1 ? 4 : 2 + int(3);
  const participants = Array.from({ length: count }, (_, i) => ({ id: `p${i + 1}`, can: ['yes', 'yes', 'yes', 'no', 'silent'][int(5)] }));
  // Level 1: the coordinator fails after telling some but not all.
  const toldBeforeFail = level === 1 ? 1 + int(count - 1) : int(2) ? null : int(count);
  const data = { participants, toldBeforeFail };
  const c = { id: `commit-paths-seed-${seed}`, tag, rules: solve(data).rules, ask: ASK, ...data };
  return { ...c, board: board(c) };
}
