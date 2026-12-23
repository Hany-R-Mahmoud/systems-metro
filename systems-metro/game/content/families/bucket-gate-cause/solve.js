// Cause step of rules K225 and K226: size a token bucket so bursts pass and a flood is cut.
const BELIEF = 'The refill a second has to be as big as the burst, or the burst is refused.';
const SIZES = 10;
const REFILLS = 8;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One step per entry of `arrivals`, each a second and how many come then.
function play(size, refill, arrivals) {
  let tokens = size;
  let last = 0;
  return arrivals.map(([at, count]) => {
    tokens = Math.min(size, tokens + refill * (at - last));
    last = at;
    const had = tokens;
    const got = Math.min(count, tokens);
    tokens -= got;
    return { at, count, had, got, left: tokens };
  });
}

const passed = (size, refill, arrivals) => play(size, refill, arrivals).reduce((sum, s) => sum + s.got, 0);
const within = (value, max) => Number.isInteger(value) && value >= 1 && value <= max;
const burstRun = (c) => [[0, c.burst], [c.gap, c.burst]];
const floodRun = (c) => Array.from({ length: c.seconds }, (_, at) => [at, c.flood]);
const bursts = (c, size, refill) => passed(size, refill, burstRun(c));
const flood = (c, size, refill) => passed(size, refill, floodRun(c));

export function judge(c, answer) {
  const { size, refill } = answer ?? {};
  if (!within(size, SIZES) || !within(refill, REFILLS)) return { correct: false };
  const through = bursts(c, size, refill);
  const burstsPass = through === 2 * c.burst;
  const floodPassed = flood(c, size, refill);
  const notes = [
    `Bursts: ${through} of ${2 * c.burst} requests ${through === 1 ? 'passes' : 'pass'}.`,
    `Swamping caller: ${floodPassed} ${floodPassed === 1 ? 'request passes' : 'requests pass'}, at most ${c.most}.`,
  ];
  return { correct: burstsPass && floodPassed <= c.most, burstsPass, floodPassed, notes };
}

const settings = () => Array.from({ length: SIZES }, (_, s) => Array.from({ length: REFILLS }, (__, r) => ({ size: s + 1, refill: r + 1 }))).flat();

export function solve(c) {
  const right = settings().filter((answer) => judge(c, answer).correct);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { size: c.burst, refill: c.burst } },
    extremes: [{ size: 1, refill: 1 }, { size: SIZES, refill: REFILLS }],
    rules: ['K225', 'K226'],
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const { size = 1, refill = 1 } = answer ?? {};
  const tick = `+${refill} a second`;
  const tokens = (n) => `${n} ${n === 1 ? 'token' : 'tokens'}`;
  const rest = (s) => `${s.count} requests, ${s.got} pass, ${s.count - s.got} ${s.count - s.got === 1 ? 'gets' : 'get'} 429`;
  const run = (arrivals, noteOf) => {
    let through = 0;
    let refused = 0;
    return play(size, refill, arrivals).map((s) => {
      through += s.got;
      refused += s.count - s.got;
      return {
        board: { token: 'gate', badges: { app: `${refused} got 429`, gate: `${s.left} left`, tick, api: `${through} passed` } },
        note: noteOf(s),
      };
    });
  };
  const through = bursts(c, size, refill);
  const lost = 2 * c.burst - through;
  const flooded = flood(c, size, refill);
  const over = flooded > c.most;
  const swamped = `swamping caller passes ${flooded}, max ${c.most}`;
  const end = lost && over ? `Wrong: ${lost} burst 429s, ${swamped}`
    : lost ? `Wrong: ${lost} burst ${lost === 1 ? 'request gets' : 'requests get'} 429`
      : over ? `Wrong: ${swamped}`
        : `Right: bursts pass; ${swamped}`;
  return [
    ...run(burstRun(c), (s) => `Burst, ${s.at} s: ${tokens(s.had)}, ${rest(s)}`),
    ...run(floodRun(c), (s) => (s.at ? `Swamped, ${s.at} s: ${tokens(s.had)}, ${rest(s)}`
      : `Swamping caller, full bucket: ${s.count} requests, ${s.got} pass`)),
    { board: { badges: { app: `bursts ${through}/${2 * c.burst}`, gate: `size ${size}`, tick, api: `${flooded} swamping` } }, note: end },
  ];
}

export function generate(seed, tag = 'bucket-gate-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const burst = 3 + int(4);
  const made = {
    id: `bucket-gate-cause-seed-${seed}`, tag, rules: ['K225', 'K226'],
    burst, gap: 2 + int(2), flood: burst + int(3), seconds: level === 1 ? 6 + int(3) : 4 + int(4),
  };
  // The lowest flood count any setting that passes the bursts can reach.
  const least = Math.min(...settings()
    .filter(({ size, refill }) => bursts(made, size, refill) === 2 * burst)
    .map(({ size, refill }) => flood(made, size, refill)));
  made.most = least + (level === 1 ? 0 : int(3)); // level 1: no room to spare
  made.ask = `Set the bucket so both bursts pass in full, and at most ${made.most} requests of a swamping caller pass.`;
  return made;
}
