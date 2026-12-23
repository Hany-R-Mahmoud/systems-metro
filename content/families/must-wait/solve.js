const ASK = 'Sort each call: wait for it, or send a message.';
const POOL = [
  ['Pay', 'approval'], ['Seats', 'seat'], ['Price', 'quote'], ['Tax', 'total'], ['Ship', 'date'], ['Door', 'code'],
  ['Mail', 'receipt'], ['Stats', 'count'], ['Bank', 'transfer'], ['Audit', 'record'], ['Search', 'index'],
  ['Club', 'points'],
];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = Object.fromEntries(c.calls.map((x) => [x.id, c.shows.includes(x.gives) ? 'wait' : 'send']));
  return { answer, rules: ['K1209', 'K1210'] };
}

export function board(c) {
  const facts = [{ label: 'The reply shows', value: c.shows.join(', ') }];
  if (c.slow) facts.push({ label: 'Slow call', value: c.slow });
  return { facts, items: c.calls.map((x) => ({ id: x.id, label: `${x.service}: ${x.gives}` })) };
}

export function generate(seed, tag = 'must-wait', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const left = [...POOL];
  const calls = Array.from({ length: level === 1 ? 6 : 4 + int(2) }, () => {
    const [service, gives] = left.splice(int(left.length), 1)[0];
    return { id: service.toLowerCase(), service, gives };
  });
  let shows;
  do {
    shows = calls.filter(() => random() < 0.45).map((x) => x.gives);
  } while (!shows.length || shows.length === calls.length);
  const c = { id: `must-wait-seed-${seed}`, tag, rules: ['K1209', 'K1210'], ask: ASK, shows, calls };
  return { ...c, board: board(c) };
}
