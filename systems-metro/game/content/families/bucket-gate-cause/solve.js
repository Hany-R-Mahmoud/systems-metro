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

// Requests that pass when each entry of `arrivals` is a second and how many come then.
function passed(size, refill, arrivals) {
  let tokens = size;
  let last = 0;
  return arrivals.reduce((sum, [at, count]) => {
    tokens = Math.min(size, tokens + refill * (at - last));
    last = at;
    const got = Math.min(count, tokens);
    tokens -= got;
    return sum + got;
  }, 0);
}

const within = (value, max) => Number.isInteger(value) && value >= 1 && value <= max;
const bursts = (c, size, refill) => passed(size, refill, [[0, c.burst], [c.gap, c.burst]]);
const flood = (c, size, refill) => passed(size, refill, Array.from({ length: c.seconds }, (_, at) => [at, c.flood]));

export function judge(c, answer) {
  const { size, refill } = answer ?? {};
  if (!within(size, SIZES) || !within(refill, REFILLS)) return { correct: false };
  const through = bursts(c, size, refill);
  const burstsPass = through === 2 * c.burst;
  const floodPassed = flood(c, size, refill);
  const notes = [
    `Bursts: ${through} of ${2 * c.burst} ${through === 1 ? 'gets' : 'get'} through.`,
    `Flood: ${floodPassed} ${floodPassed === 1 ? 'gets' : 'get'} through, at most ${c.most} allowed.`,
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
  made.ask = `Set the bucket so both bursts pass in full and at most ${made.most} of the flood get through.`;
  return made;
}
