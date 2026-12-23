const ASK = 'Set how many messages each service handles, all its workers together.';
const NAMES = ['Email', 'Billing', 'Search', 'Audit', 'Reports', 'Stats'];
// Above any one service's count, and generate never makes a total equal to it.
const START = 30;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = Object.fromEntries(c.services.map((s) => [s.id, c.published - s.after]));
  if (c.dials.some((d) => d.id === 'total')) answer.total = Object.values(answer).reduce((a, b) => a + b, 0);
  return { answer, rules: ['K704', 'K705'] };
}

export function board(c) {
  return {
    facts: [
      { label: 'Published', value: `${c.published} messages` },
      ...c.services.map((s) => ({
        label: `${s.name} group`,
        value: `${s.workers} worker${s.workers > 1 ? 's' : ''}, ${s.after ? `joins after ${s.after}` : 'from the start'}`,
      })),
      { label: 'History replay', value: 'none' },
    ],
  };
}

export const dials = (services, total) => [
  ...services.map((s) => ({ id: s.id, label: `${s.name} handles`, start: START })),
  ...(total ? [{ id: 'total', label: 'Handled in all', start: START }] : []),
];

export function generate(seed, tag = 'fanout-count', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let published;
  let services;
  let s;
  do {
    published = 6 + int(15);
    const names = [...NAMES];
    services = Array.from({ length: level === 1 ? 4 : 2 + int(2) }, () => {
      const [name] = names.splice(int(names.length), 1);
      return { id: name.toLowerCase(), name, workers: 1 + int(4), after: int(2) ? 0 : 1 + int(published) };
    });
    if (level === 1) services[int(4)].after = published;
    s = solve({ published, services, dials: dials(services, level === 1) });
  } while (!services.some((x) => x.after === 0) || !services.some((x) => x.after > 0)
    || !services.some((x) => x.workers > 1) || s.answer.total === START);
  const c = {
    id: `fanout-count-seed-${seed}`, tag, rules: s.rules, ask: ASK,
    published, services, dials: dials(services, level === 1),
  };
  return { ...c, board: board(c) };
}
