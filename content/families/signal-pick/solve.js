const ASK = 'Put each question on the signal that answers it.';
const RULES = ['K1001', 'K1002', 'K1003'];
const BINS = { many: 'metric', route: 'trace', event: 'log' };

const POOL = {
  many: ['Errors per minute?', 'CPU up this week?', 'Orders per hour?', 'Has load doubled?', 'How full is disk?',
    'Are many slow now?', 'Sign-ups today?'],
  route: ['Where did #81 go?', '#42: slowest hop?', '#63 waited where?', '#18 called what?', '#77: which path?',
    '#29: time per hop?'],
  event: ['Error text for #7?', 'SQL run at 9:14?', 'Startup warnings?', 'File that failed?', 'IP refused at 3am?',
    'What did #5 send?'],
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
  return { answer: Object.fromEntries(c.items.map((item) => [item.id, BINS[item.about]])), rules: RULES };
}

export function generate(seed, tag = 'signal-pick', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const k = int(i + 1);
      [out[i], out[k]] = [out[k], out[i]];
    }
    return out;
  };
  const size = level ? 8 : 6 + int(3);
  const want = { many: 2, route: 2, event: 2 };
  for (let i = 6; i < size; i++) want[['many', 'route', 'event'][int(3)]]++;
  // Level 1 always has a question about many requests that sounds like one, and an event that names a request.
  const forced = level ? {
    many: [['Are many slow now?', 'Has load doubled?'][int(2)]],
    event: [['Error text for #7?', 'What did #5 send?'][int(2)]],
  } : {};
  const picked = Object.entries(want).flatMap(([about, n]) => {
    const first = forced[about] ?? [];
    const rest = shuffle(POOL[about].filter((text) => !first.includes(text)));
    return [...first, ...rest].slice(0, n).map((label) => ({ label, about }));
  });
  const items = shuffle(picked).map(({ label, about }, i) => ({ id: `q${i + 1}`, label, about }));
  return { id: `signal-pick-seed-${seed}`, tag, rules: RULES, ask: ASK, items };
}
