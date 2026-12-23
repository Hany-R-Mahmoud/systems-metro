const ASK = 'Tap every copy that can answer without losing anything this user wrote or saw.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rulesOf = (c) => ['K610', 'K611', ...(c.seenPos === null ? [] : ['K612'])];

export function solve(c) {
  const need = Math.max(c.writePos, c.seenPos ?? 0);
  return { answer: ['leader', ...c.copies.filter((f) => f.applied >= need).map((f) => f.id)], rules: rulesOf(c), need };
}

export function board(c) {
  return {
    facts: [
      { label: 'Your last write', value: `position ${c.writePos}` },
      ...(c.seenPos === null ? [] : [{ label: 'Already seen', value: `up to position ${c.seenPos}` }]),
      { label: 'A copy at N', value: 'has writes 1 to N' },
    ],
    items: [
      { id: 'leader', label: `Leader · ${c.leaderPos}`, piece: 'database' },
      ...c.copies.map((f) => ({ id: f.id, label: `Follower ${f.id.toUpperCase()} · ${f.applied}`, piece: 'replica' })),
    ],
  };
}

export function generate(seed, tag = 'own-write-route', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const between = (lo, hi) => lo + int(hi - lo + 1);
  const leaderPos = between(40, 200);
  const size = between(3, 4);
  let writePos;
  let seenPos;
  let applied;
  let allowed;
  do {
    writePos = leaderPos - between(2, 20);
    if (level === 1) {
      seenPos = between(writePos + 1, leaderPos);
      // one follower has the write but not what was seen, one sits exactly at what was seen
      applied = [between(writePos, seenPos - 1), seenPos];
    } else {
      seenPos = int(2) ? between(writePos - 8, leaderPos) : null;
      applied = [];
    }
    while (applied.length < size) applied.push(leaderPos - between(0, 30));
    allowed = applied.filter((a) => a >= Math.max(writePos, seenPos ?? 0)).length;
  } while (allowed === 0 || allowed === size);
  for (let i = applied.length - 1; i > 0; i--) {
    const j = int(i + 1);
    [applied[i], applied[j]] = [applied[j], applied[i]];
  }
  const c = {
    id: `own-write-route-seed-${seed}`, tag, rules: rulesOf({ seenPos }), ask: ASK,
    leaderPos, copies: applied.map((a, i) => ({ id: 'bcde'[i], applied: a })), writePos, seenPos,
  };
  return { ...c, board: board(c) };
}
