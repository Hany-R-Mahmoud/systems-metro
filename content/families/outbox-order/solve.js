const ASK = 'Tap every step that happens, in order. A stopped relay starts again.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const times = (n, steps) => Array(n).fill(steps).flat();
  const relay = [
    'commit',
    ...times(c.readStops, ['read']),
    ...times(c.refused + c.sendStops, ['read', 'send']),
    'read', 'send', 'clear',
  ];
  const answer = ['write-order', 'write-event', ...(c.app === 'before-commit' ? [] : relay)];
  return { answer, rules: ['K723', 'K724', 'K725'] };
}

export function generate(seed, tag = 'outbox-order', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  let app;
  let readStops;
  let refused;
  let sendStops;
  let faults;
  do {
    app = random() < 0.15 && !level ? 'before-commit' : ['none', 'after-commit'][int(0, 1)];
    [readStops, refused, sendStops] = app === 'before-commit' ? [0, 0, 0] : [int(0, 1), int(0, 2), int(0, 2)];
    faults = readStops + refused + sendStops;
  } while (faults > 3 || (level && faults < 2));
  return { id: `outbox-order-seed-${seed}`, tag, rules: ['K723', 'K724', 'K725'], ask: ASK, app, readStops, refused, sendStops };
}
