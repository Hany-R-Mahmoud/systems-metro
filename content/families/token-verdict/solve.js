const ASK = 'Tap every check this token fails. If it fails none, switch on Accept.';
const APIS = ['orders', 'billing', 'search', 'photos'];
const EDITS = { audience: 'audience', expiry: 'end time', user: 'user' };
const RULES = ['K1111', 'K1112', 'K1113', 'K1114'];
const clock = (minute) => `12:${String(minute).padStart(2, '0')}`;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const t = c.token;
  const failed = [
    (t.alg !== 'RS256' || t.key !== c.trustedKey || t.edited) && 'signature',
    c.now >= t.ends + c.leeway && 'expiry',
    t.aud !== c.api && 'audience',
  ].filter(Boolean);
  return { answer: { parts: [failed], flags: { accept: failed.length === 0 } }, rules: RULES };
}

export function board(c) {
  const t = c.token;
  return {
    facts: [
      { label: 'This API', value: `${c.api}; trusts RS256 with key ${c.trustedKey}` },
      { label: 'Time now', value: `${clock(c.now)}, slack ${c.leeway} min` },
      { label: 'Signed with', value: t.alg === 'none' ? 'no algorithm: not signed' : `${t.alg}, key ${t.key}` },
      { label: 'Since signing', value: t.edited ? `${EDITS[t.edited]} edited` : 'unchanged' },
      { label: 'Token is for', value: t.aud },
      { label: 'Token ends', value: clock(t.ends) },
    ],
  };
}

export function generate(seed, tag = 'token-verdict', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const fails = () => random() < 0.4;
  const api = pick(APIS);
  const trustedKey = pick(['K1', 'K2']);
  const now = 10 + int(36);
  // Level 1: there is slack, and the end time is within 5 minutes of now.
  const leeway = level === 1 ? 1 + int(5) : int(4) === 0 ? 1 + int(3) : 0;
  const late = fails();
  let ends;
  if (late) ends = now - leeway - int(level === 1 ? 6 - leeway : 8);
  else ends = now - leeway + 1 + int(level === 1 ? leeway + 5 : 12);
  const token = { alg: 'RS256', key: trustedKey, edited: null, aud: fails() ? pick(APIS.filter((a) => a !== api)) : api, ends };
  if (fails()) {
    const reason = pick(['none', 'HS256', 'key', 'edit']);
    if (reason === 'key') token.key = trustedKey === 'K1' ? 'K2' : 'K1';
    else if (reason === 'edit') token.edited = pick(Object.keys(EDITS));
    else token.alg = reason;
  }
  const c = { id: `token-verdict-seed-${seed}`, tag, rules: RULES, ask: ASK, api, trustedKey, now, leeway, token };
  return { ...c, note: 'Which checks go wrong, and why, varies.', board: board(c) };
}
