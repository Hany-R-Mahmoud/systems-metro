const ASK = 'Trace every try until the sender stops.';
const RULES = ['K229', 'K230', 'K231'];
const SHOWN = { down: 'receiver down', lost: 'reply lost', ok: 'gets through' };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// at least three tries, one 'down', and a lost reply followed by a delivery that arrives again
const repeats = (tries) => tries.length >= 3 && tries.includes('down') && tries.includes('lost')
  && tries.slice(tries.indexOf('lost') + 1).some((t) => t !== 'down');

export function solve(c) {
  const path = ['sender'];
  let stored = c.seenBefore;
  let queued = 0;
  let delivered = false;
  for (const outcome of c.tries.slice(0, c.maxTries)) {
    path.push('receiver');
    if (outcome !== 'down') {
      path.push('seen', 'receiver');
      if (!stored) {
        path.push('queue', 'receiver');
        stored = true;
        queued++;
      }
    }
    path.push('sender');
    delivered = outcome === 'ok';
    if (delivered) break;
  }
  return { answer: path, rules: RULES, queued, delivered };
}

export function generate(seed, tag = 'webhook-retry', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let maxTries;
  let tries;
  do {
    maxTries = level === 1 ? 4 : 2 + int(3);
    tries = [];
    // the sender stops at the first success or at the limit
    while (tries.length < maxTries && tries.at(-1) !== 'ok') tries.push(['down', 'lost', 'ok'][int(3)]);
  } while (tries.length < 2 || tries.every((t) => t === 'down') || (level === 1 && !repeats(tries)));
  const seenBefore = level !== 1 && int(2) === 1;
  const board = { tries: tries.map((t, i) => ({ label: `Try ${i + 1}`, sub: SHOWN[t] })) };
  return { id: `webhook-retry-seed-${seed}`, tag, rules: RULES, ask: ASK, maxTries, tries, seenBefore, board };
}
