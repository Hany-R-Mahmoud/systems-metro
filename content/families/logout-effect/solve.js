const ASK = 'A thief holds these copies, all made before anyone signed out. Sort them.';
const NAMES = ['Ana', 'Ben', 'Bo', 'Cy', 'Dee', 'Eve', 'Fay', 'Gus', 'Ian', 'Jo', 'Kim', 'Lee', 'Max'];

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

export function solve(c) {
  const listed = c.denyList ? c.listed ?? c.signedOut : [];
  const answer = {};
  for (const { id, who, kind, ends } of c.copies) {
    const taken = kind === 'session' ? !c.signedOut.includes(who) : c.now < ends && !listed.includes(who);
    answer[id] = taken ? 'in' : 'out';
  }
  return { answer, rules: ['K1109', 'K1110', 'K1113'] };
}

export function board(c) {
  let checks = 'signature and end time, no slack';
  if (c.denyList) checks = c.listed ? `signature, end time (no slack), block list: ${c.listed.join(', ')}` : 'signature, end time (no slack) and a list of signed-out users';
  return {
    facts: [
      { label: 'Time now', value: `minute ${c.now}` },
      { label: 'Signed out', value: c.signedOut.join(', ') },
      { label: 'Sign-out does', value: "deletes that user's server sessions" },
      { label: 'Sessions', value: 'end only when deleted' },
      { label: 'API checks tokens', value: checks },
    ],
    items: c.copies.map((k) => ({ id: k.id, label: k.kind === 'session' ? `${k.who} session ID` : `${k.who} token, ends ${k.ends}` })),
  };
}

export function generate(seed, tag = 'logout-effect', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  let c;
  // Both bins are used and every signed-out user has a copy.
  // Level 1: the list misses a signed-out user whose live token therefore matters.
  const tooEasy = () => {
    if (new Set(Object.values(solve(c).answer)).size < 2) return true;
    if (c.signedOut.some((who) => !c.copies.some((k) => k.who === who))) return true;
    if (telling(Object.values(solve(c).answer))) return true;
    if (level !== 1) return false;
    const live = (listed) => c.copies.some((k) => k.kind === 'token' && k.ends > c.now
      && c.signedOut.includes(k.who) && c.listed.includes(k.who) === listed);
    return !live(true) || !live(false);
  };
  do {
    const now = 10 + int(61);
    const users = shuffle(NAMES).slice(0, level === 1 ? 3 : 2 + int(2));
    const signedOut = users.slice(0, level === 1 ? 2 : 1 + int(users.length - 1));
    const list = level === 1
      ? { denyList: true, listed: [signedOut[int(2)]] }
      : { denyList: int(2) === 1 };
    const seen = new Map();
    const count = 4 + int(4);
    while (seen.size < count) {
      const who = users[int(users.length)];
      const ends = int(2) === 0 ? undefined : int(7) === 0 ? now : Math.min(99, Math.max(1, now - 15 + int(46)));
      const copy = ends === undefined ? { who, kind: 'session' } : { who, kind: 'token', ends };
      seen.set(`${who} ${ends}`, copy); // no copy appears twice
    }
    const copies = [...seen.values()].map((k, i) => ({ id: `c${i + 1}`, ...k }));
    c = { id: `logout-effect-seed-${seed}`, tag, rules: ['K1109', 'K1110', 'K1113'], ask: ASK, now, ...list, signedOut, copies };
  } while (tooEasy());
  return { ...c, note: 'Sessions and tokens of users who did and did not sign out.', board: board(c) };
}
