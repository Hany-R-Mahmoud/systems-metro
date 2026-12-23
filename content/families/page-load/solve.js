const ASK = 'The browser looks in its cache first. Trace the request until it has the page.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const path = ['br', 'bc', 'br'];
  if (c.browserCopy && c.browserCopy.age < c.browserCopy.life) return { answer: path, rules: ['K5', 'K130'] };
  const rules = ['K5', 'K130', 'K103'];
  if (!c.address || c.address.age >= c.address.ttl) {
    path.push('dns', 'br');
    rules.push('K101');
  }
  path.push('cdn');
  if (!c.cdnCopy || c.cdnCopy.age >= c.cdnCopy.life) path.push('web', 'cdn');
  path.push('br');
  return { answer: path, rules };
}

export function board(c) {
  const say = (r, limit, words) => (r ? `${r.age} s old, ${words} ${r[limit]} s` : 'none');
  return {
    browserCopy: say(c.browserCopy, 'life', 'good for'),
    address: say(c.address, 'ttl', 'TTL'),
    cdnCopy: say(c.cdnCopy, 'life', 'good for'),
  };
}

export function generate(seed, tag = 'page-load', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  // state: 'fresh', 'stale' (sometimes exactly at the limit) or 'none'
  const record = (state, limit, limits) => {
    if (state === 'none') return null;
    const max = pick(limits);
    const step = max / 10;
    const age = state === 'fresh' ? step * (1 + int(9)) : max + step * (int(3) === 0 ? 0 : 1 + int(10));
    return { age, [limit]: max };
  };
  const browser = int(5) === 0 ? 'fresh' : pick(['stale', 'none']);
  const c = {
    id: `page-load-seed-${seed}`,
    tag,
    rules: ['K5', 'K101', 'K103', 'K130'],
    ask: ASK,
    browserCopy: record(browser, 'life', [30, 60, 120, 600]),
    address: record(pick(['fresh', 'fresh', 'stale', 'none']), 'ttl', [60, 300, 3600]),
    cdnCopy: record(pick(['fresh', 'fresh', 'stale', 'none']), 'life', [60, 300, 600, 3600]),
  };
  if (level === 1) {
    // One record sits exactly on its limit and the browser's copy never short-cuts it, so that boundary decides.
    const key = pick(['browserCopy', 'address', 'cdnCopy']);
    const limit = key === 'address' ? 'ttl' : 'life';
    const copy = c.browserCopy;
    if (key !== 'browserCopy' && copy && copy.age < copy.life) copy.age += copy.life;
    const max = c[key]?.[limit] ?? 600;
    c[key] = { age: max, [limit]: max };
  }
  return { ...c, board: board(c) };
}
