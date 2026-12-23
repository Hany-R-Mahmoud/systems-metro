const ASK = 'Move the request hop by hop until the user gets an answer on screen.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve({ holds, address, user, code }) {
  const rules = new Set(['K1115']);
  const done = (answer) => ({ answer, rules: [...rules].sort() });
  const path = ['browser', 'app'];
  const callApi = () => done([...path, 'api', 'app', 'browser']);
  if (holds === 'token') return callApi();
  if (holds === 'ended-refresh' || holds === 'ended-refused') {
    rules.add('K1118');
    path.push('auth', 'app');
    if (holds === 'ended-refresh') return callApi();
  }
  path.push('browser', 'auth', 'browser');
  if (address === 'unknown') {
    rules.add('K1116');
    return done(path);
  }
  path.push('app');
  if (user === 'refuses') {
    rules.add('K1116');
    return done([...path, 'browser']);
  }
  path.push('auth', 'app');
  if (code !== 'fresh') {
    rules.add('K1117');
    return done([...path, 'browser']);
  }
  return callApi();
}

export function generate(seed, tag = 'code-flow', level = 0) {
  const random = mulberry32(seed >>> 0);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const what = pick(['photos', 'calendar', 'contacts']);
  // Repeats weight the lists: first visits and good answers come up most.
  const holds = level === 1 ? 'ended-refused'
    : pick(['nothing', 'nothing', 'nothing', 'ended', 'ended', 'ended-refresh', 'token']);
  const address = pick(['known', 'known', 'known', 'unknown']);
  const user = pick(['allows', 'allows', 'allows', 'refuses']);
  const code = pick(['fresh', 'fresh', 'used', 'expired']);
  const c = { id: `code-flow-seed-${seed}`, tag, ask: ASK, what, holds, address, user, code };
  return { ...c, rules: solve(c).rules };
}
