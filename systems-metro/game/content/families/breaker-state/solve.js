const ASK = "Tap the breaker's state right after each call.";
const RULES = ['K911', 'K912', 'K913', 'K914'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The states after each call; `resets` false counts failures forever, to see whether a reset matters.
function run(c, resets = true) {
  let state = 'closed';
  let count = 0;
  let interval = 0;
  let good = 0;
  let openedAt = 0;
  let trialFailed = false;
  const states = c.calls.map(({ t, ok }) => {
    if (state === 'open' && t >= openedAt + c.openFor) [state, good] = ['half', 0];
    if (state === 'closed') {
      const now = resets ? Math.floor(t / c.window) : 0;
      if (now !== interval) [interval, count] = [now, 0];
      if (!ok && ++count >= c.limit) [state, openedAt] = ['open', t];
    } else if (state === 'half') {
      if (!ok) [state, openedAt, trialFailed] = ['open', t, true];
      else if (++good >= c.toClose) [state, count] = ['closed', 0];
    }
    return state;
  });
  return { states, trialFailed };
}

export function solve(c) {
  return { answer: { parts: run(c).states.map((s) => [s]) }, rules: RULES };
}

export function board(c) {
  return { seen: c.calls.map(({ t, ok }) => ({ label: `${t} s`, sub: ok ? 'ok' : 'fail' })) };
}

export function generate(seed, tag = 'breaker-state', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const make = (settings, calls) => {
    const c = { id: `breaker-state-seed-${seed}`, tag, rules: RULES, ask: ASK, ...settings, calls };
    return { ...c, board: board(c) };
  };
  // Calls never land exactly on a reset.
  const adder = (calls, window) => (t, ok) => {
    const at = t % window === 0 ? t + 1 : t;
    calls.push({ t: at, ok });
    return at;
  };

  // A failure either side of a reset, then a tripped breaker whose trial call fails.
  const hard = () => {
    const window = [15, 20, 30][int(3)];
    const openFor = 4 + int(7);
    const toClose = 2 + int(2);
    const calls = [];
    const add = adder(calls, window);
    add(window - 1 - int(5), false);
    let t = add(window + 1 + int(4), false);
    let opened = add(t + 1 + int(4), false);
    if (random() < 0.5) add(opened + 1 + int(openFor - 1), true);
    t = opened + openFor + int(3);
    if (random() < 0.5) t = add(t, true) + 1 + int(3);
    opened = add(t, false);
    t = opened;
    if (calls.length < 6) t = add(opened + 1 + int(openFor - 1), random() < 0.5);
    while (calls.length < 6) t = add(Math.max(t + 1, opened + openFor) + int(3), true);
    return make({ limit: 2, window, openFor, toClose }, calls);
  };
  if (level === 1) return hard();

  for (let attempt = 0; attempt < 200; attempt++) {
    const settings = { limit: 2 + int(2), window: [10, 15, 20, 30][int(4)], openFor: 4 + int(7), toClose: 1 + int(3) };
    const calls = [];
    const add = adder(calls, settings.window);
    const size = 5 + int(2);
    let t = int(4);
    while (calls.length < size) t = add(t + 1 + int(calls.length < 3 ? 4 : settings.openFor), random() < 0.4);
    const c = make(settings, calls);
    if (run(c).states.includes('open')) return c;
  }
  return hard();
}
