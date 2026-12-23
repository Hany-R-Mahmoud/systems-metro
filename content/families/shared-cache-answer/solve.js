const ASK = 'Tap each call the cache can answer without asking the service.';
const RULES = ['K222', 'K5', 'K221'];
const CALLS = [
  ['get-menu', 'GET', '/menu'], ['get-stock', 'GET', '/stock'], ['get-hours', 'GET', '/hours'], ['get-price', 'GET', '/price'],
  ['post-menu-get', 'POST', '/Menu/Get'], ['post-stock-get', 'POST', '/Stock/Get'], ['post-cart-add', 'POST', '/Cart/Add'],
];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function why({ method, age, lifetime }) {
  if (method !== 'GET') return 'not a GET';
  if (age === null) return 'no copy';
  return age < lifetime ? 'fresh' : 'stale';
}

export function solve(c) {
  return {
    answer: c.calls.filter((call) => why(call) === 'fresh').map((call) => call.id),
    rules: RULES,
    why: Object.fromEntries(c.calls.map((call) => [call.id, why(call)])),
  };
}

export function generate(seed, tag = 'shared-cache-answer', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let calls;
  let marked;
  do {
    const pool = [...CALLS];
    calls = Array.from({ length: (level === 1 ? 6 : 5) + int(2) }, () => {
      const [id, method, path] = pool.splice(int(pool.length), 1)[0];
      const lifetime = [30, 60, 300][int(3)];
      // no copy, exactly as old as its life, or anywhere up to half as old again
      const roll = int(8);
      const age = roll === 0 ? null : roll < 3 ? lifetime : int(lifetime * 1.5);
      return { id, method, path, age, lifetime };
    });
    if (level === 1) {
      // both traps every time: a GET copy exactly at its life, and a POST whose copy looks young
      const get = calls.find((call) => call.method === 'GET');
      const post = calls.find((call) => call.method === 'POST');
      get.age = get.lifetime;
      post.age = int(post.lifetime);
    }
    marked = calls.filter((call) => why(call) === 'fresh').length;
  } while (marked === 0 || marked === calls.length);
  const board = {
    calls: calls.map(({ method, path, age, lifetime }) => ({
      label: `${method} ${path}`,
      sub: age === null ? 'no copy' : `${age}s old, ${lifetime}s life`,
    })),
  };
  return { id: `shared-cache-answer-seed-${seed}`, tag, rules: RULES, ask: ASK, calls, board };
}
