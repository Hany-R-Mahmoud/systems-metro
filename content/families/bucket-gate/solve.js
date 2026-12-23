const ASK = 'Sort each request: does it pass or get a 429?';
const RULES = ['K225', 'K226'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  let tokens = c.capacity;
  let last = 0;
  const answer = {};
  const tokensLeft = c.times.map((at, i) => {
    // whole-second refills since the last request, capped at the bucket size
    tokens = Math.min(c.capacity, tokens + c.refill * (at - last));
    last = at;
    answer[`r${i + 1}`] = tokens > 0 ? 'pass' : 'no';
    if (tokens > 0) tokens--;
    return tokens;
  });
  return { answer, rules: RULES, tokensLeft };
}

export function generate(seed, tag = 'bucket-gate', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  if (level === 1) {
    const capacity = 2 + int(2);
    const refill = 1 + int(2);
    let at = 0;
    const times = Array.from({ length: 7 - capacity }, (_, i) => {
      if (i) at += [0, 0, 0, 1][int(4)];
      return at;
    });
    // a pause that would overfill the bucket, then one request more than it holds
    times.push(...Array(capacity + 1).fill(at + 3 + int(6)));
    return { id: `bucket-gate-seed-${seed}`, tag, rules: RULES, ask: ASK, capacity, refill, times };
  }
  let made;
  do {
    const capacity = 1 + int(4);
    const refill = 1 + int(2);
    let at = 0;
    // mostly bursts, some short gaps and now and then a long pause
    const times = Array.from({ length: 5 + int(4) }, (_, i) => {
      if (i) at += [0, 0, 0, 0, 0, 0, 1, 1, 2, 3 + int(8)][int(10)];
      return at;
    });
    made = { id: `bucket-gate-seed-${seed}`, tag, rules: RULES, ask: ASK, capacity, refill, times };
  } while (!Object.values(solve(made).answer).includes('no'));
  return made;
}
