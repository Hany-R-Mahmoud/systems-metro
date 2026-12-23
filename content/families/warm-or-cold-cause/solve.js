// Cause step of rules K1227 and K1232: keep copies started so that cold starts and cost both fit.
const BELIEF = 'A free copy is always there, so none has to be kept started.';
const MOST = 10; // the dial's end

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One entry per request. freeAt has one entry per copy; the kept ones are there before the first request.
function play({ durationS, arrivals }, kept, endIsFree = true) {
  const freeAt = Array(kept).fill(0);
  let colds = 0;
  return arrivals.map((t) => {
    let at = freeAt.findIndex((end) => (endIsFree ? end <= t : end === 0 || end < t));
    const cold = at < 0;
    if (cold) {
      at = freeAt.push(0) - 1;
      colds++;
    }
    freeAt[at] = t + durationS;
    return { t, cold, colds, copies: freeAt.length, busy: freeAt.filter((end) => end > t).length };
  });
}

const coldStarts = (c, kept) => play(c, kept).at(-1).colds;
const inRange = (kept) => Number.isInteger(kept) && kept >= 0 && kept <= MOST;

export function judge(c, answer) {
  const kept = answer?.kept;
  if (!inRange(kept)) return { correct: false };
  const cold = coldStarts(c, kept);
  const cents = kept * c.centsEach;
  const coldOk = cold <= c.maxCold;
  const costOk = cents <= c.budgetCents;
  const notes = [
    `${many(cold, 'cold start')}, ${c.maxCold || 'none'} allowed.`,
    `Kept copies cost ${many(cents, 'cent')}, ${c.budgetCents} allowed.`,
  ];
  return { correct: coldOk && costOk, cold, coldOk, cents, costOk, notes };
}

export function solve(c) {
  const right = Array.from({ length: MOST + 1 }, (_, kept) => ({ kept })).filter((a) => judge(c, a).correct);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { kept: 0 } },
    extremes: [{ kept: 0 }, { kept: MOST }],
    rules: ['K1227', 'K1232'],
  };
}

export const accepts = (c) => solve(c).accepts;

const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function replay(c, answer) {
  const kept = inRange(answer?.kept) ? answer.kept : 0;
  const frames = play(c, kept).map(({ t, cold, colds, copies, busy }, at) => ({
    at,
    board: { token: 'copies', counts: { copies }, badges: { copies: `${busy} busy`, platform: `${colds} cold` } },
    note: cold ? `Request at ${t} s: no copy is free, a new one starts cold` : `Request at ${t} s: a free copy takes it`,
  }));
  const { cold, coldOk, cents, costOk } = judge(c, { kept });
  const against = (ok, limit) => `${ok ? 'within' : 'over'} ${limit}`;
  return [
    { board: { counts: { copies: kept }, badges: { copies: '0 busy', platform: '0 cold' } }, note: `${kept} ${kept === 1 ? 'copy' : 'copies'} kept started` },
    ...frames,
    {
      board: { token: 'platform', marks: { platform: coldOk ? 'right' : 'wrong', copies: costOk ? 'right' : 'wrong' } },
      note: `${many(cold, 'cold start')}: ${against(coldOk, c.maxCold)}. ${many(cents, 'cent')}: ${against(costOk, c.budgetCents)}`,
    },
  ];
}

export function generate(seed, tag = 'warm-or-cold-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let durationS;
  let arrivals;
  let peak;
  do {
    durationS = 2 + int(5);
    let t = 0;
    arrivals = Array.from({ length: 6 + int(4) }, (_, i) => (i ? (t += 1 + int(durationS)) : 0));
    peak = play({ durationS, arrivals }, 0).at(-1).copies;
    // Level 1: counting a copy as busy in the second it ends gives a higher, wrong count.
  } while (peak < (level === 1 ? 3 : 2)
    || (level === 1 && play({ durationS, arrivals }, 0, false).at(-1).copies === peak));
  const maxCold = int(level === 1 ? 2 : 3) % peak;
  const centsEach = 2 + int(5);
  // The most copies the money pays for: the fewest that do, or up to two more at level 0.
  const top = Math.min(MOST - 1, peak - maxCold + (level === 1 ? 0 : int(3)));
  const budgetCents = top * centsEach + int(centsEach);
  const cold = maxCold ? `at most ${many(maxCold, 'cold start')}` : 'no cold start';
  return {
    id: `warm-or-cold-cause-seed-${seed}`, tag, rules: ['K1227', 'K1232'],
    ask: `Set how many copies to keep started: ${cold}, for at most ${budgetCents} cents.`,
    durationS, arrivals, maxCold, centsEach, budgetCents,
    board: { price: `${centsEach} cents`, cold: maxCold ? `at most ${maxCold}` : 'none allowed' }, note: 'Requests arriving over time.',
  };
}
