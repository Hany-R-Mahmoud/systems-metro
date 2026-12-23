const ASK = 'Put what reaches you in order, first to last.';
const RULES = ['K228'];
const NAMES = ['paid', 'shipped', 'refund', 'billed', 'signup'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const arrivals = c.events.flatMap(({ name, at }) => [
    { second: at, at, tile: `hook-${name}` },
    { second: Math.ceil(at / c.pollEvery) * c.pollEvery, at, tile: `poll-${name}` },
  ]).sort((a, b) => a.second - b.second || a.at - b.at);
  return { answer: arrivals.map((a) => a.tile), rules: RULES, seconds: arrivals.map((a) => a.second) };
}

export function generate(seed, tag = 'event-arrival', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pollEvery = [20, 30, 60][int(3)];
  // four events over three poll windows: at least two share a poll
  const count = level === 1 ? 4 : 2 + int(2);
  const names = [...NAMES];
  const times = new Set();
  while (times.size < count) {
    const at = 1 + int(3 * pollEvery - 1);
    if (at % pollEvery) times.add(at);
  }
  const events = [...times].sort((a, b) => a - b).map((at) => ({ name: names.splice(int(names.length), 1)[0], at }));
  const board = {
    events: events.map(({ name, at }) => ({ label: name, sub: `at ${at} s` })),
    // by name, poll before hook: a hook always arrives first, so the tray is never the answer
    tiles: events.map((e) => e.name).sort().flatMap((name) => [
      { id: `poll-${name}`, label: `Poll finds ${name}`, piece: 'clock' },
      { id: `hook-${name}`, label: `Hook: ${name}`, piece: 'service' },
    ]),
  };
  return { id: `event-arrival-seed-${seed}`, tag, rules: RULES, ask: ASK, pollEvery, events, board };
}
