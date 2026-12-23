const RULES = ['K1119', 'K1120', 'K1121', 'K1122'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve({ clientId, issuer, now, nonce, idToken, needs, infoSub }) {
  const signedIn = idToken.iss === issuer && idToken.aud === clientId && now < idToken.ends && idToken.nonce === nonce;
  const carried = idToken.carries.includes(needs);
  const ask = signedIn && !carried;
  const path = ['app', 'auth', 'app', ...(ask ? ['info', 'app'] : []), 'browser'];
  const shown = signedIn && (carried || infoSub === idToken.sub);
  return {
    answer: { parts: [path], flags: { signedIn, shown } },
    rules: ask ? RULES : RULES.slice(0, 2),
  };
}

export function generate(seed, tag = 'id-token-walk', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const clientId = pick(['shop', 'blog', 'docs', 'news']);
  const issuer = 'id.example';
  const needs = pick(['name', 'email']);
  const now = int(46);
  const nonce = `n${2 + int(8)}`;
  const sub = `u${40 + int(9)}`;
  const carries = pick([[], [], ['name'], ['email'], ['name', 'email']]);
  const idToken = { iss: issuer, aud: clientId, ends: now + (level === 1 ? 1 : 2 + int(8)), nonce, sub, carries };
  // Level 1 keeps only the near misses.
  const wrong = pick(level === 1 ? ['', '', '', 'aud', 'ends', 'nonce'] : ['', '', '', '', 'iss', 'aud', 'ends', 'nonce']);
  if (wrong === 'iss') idToken.iss = 'id.other.example';
  if (wrong === 'aud') idToken.aud = level === 1 ? `${clientId}-admin` : pick(['shop', 'blog', 'docs', 'news'].filter((x) => x !== clientId));
  if (wrong === 'ends') idToken.ends = level === 1 ? now : now - int(Math.min(now, 5) + 1);
  if (wrong === 'nonce') idToken.nonce = `n${level === 1 ? Number(nonce.slice(1)) - 1 : Number(nonce.slice(1)) + 10}`;
  const infoSub = random() < 0.3 ? `u${Number(sub.slice(1)) + 50}` : sub;
  const time = (minute) => `12:${String(minute).padStart(2, '0')}`;
  const c = {
    id: `id-token-walk-seed-${seed}`, tag,
    ask: `Finish the sign-in with no needless call, then answer the browser. The page wants the user's ${needs}.`,
    clientId, issuer, now, nonce, idToken, needs, infoSub,
    board: { now: time(now), ends: time(idToken.ends), holds: [`user ${sub}`, ...carries].join(' and ') },
  };
  return { ...c, rules: solve(c).rules };
}
