const ASK = 'A thief copies the newest credential. Set how many minutes after the block it still works.';
const LIVES = [5, 10, 15, 20, 30, 60];
const CHECKS = {
  session: 'server record',
  token: 'signature and end time, no slack',
  'token-list': 'signature, end time (no slack) and a list of blocked users',
};

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const used = (c.blockedAt - (c.first ?? 0)) % c.life;
  const minutes = c.kind === 'token' ? (c.life - used) % c.life : 0;
  return { answer: { minutes }, rules: ['K1109', 'K1110', 'K1118'] };
}

export function board(c) {
  const session = c.kind === 'session';
  return {
    ...c.board,
    facts: [
      { label: 'Credential', value: session ? 'session ID' : `signed token, lasts ${c.life} min` },
      { label: 'First one', value: `minute ${c.first ?? 0}${session ? '' : ', renewed as it ends'}` },
      { label: 'Blocked at', value: `minute ${c.blockedAt}` },
      { label: 'The block', value: 'deletes sessions and stops renewals' },
      { label: 'API checks', value: CHECKS[c.kind] },
      { label: 'Same minute', value: 'a block comes before a renewal' },
    ],
  };
}

export function generate(seed, tag = 'revoke-window', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const life = pick(LIVES);
  // Level 1: a plain token whose renewals do not count from minute 0.
  const kind = level === 1 ? 'token' : pick(['token', 'token', 'token', 'session', 'token-list']);
  const start = level === 1 ? { first: 1 + int(life - 1) } : {};
  const after = int(8) === 0 ? life * (1 + int(Math.floor(240 / life))) : 1 + int(240);
  const c = {
    id: `revoke-window-seed-${seed}`, tag, rules: ['K1109', 'K1110', 'K1118'], ask: ASK, kind, life, ...start,
    blockedAt: (start.first ?? 0) + after, board: { start: { minutes: 60 } }, // every answer is under 60
  };
  return { ...c, note: 'The credential, its lifetime and the minute of the block vary.', board: board(c) };
}
