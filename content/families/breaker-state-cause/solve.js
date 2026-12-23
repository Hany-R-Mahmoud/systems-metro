// Cause step of K911 and K912: set a fail limit that sits out a blip and opens in a real outage.
const BELIEF = "The limit has to be higher than all the blip's failures put together.";
const RULES = ['K911', 'K912'];
const TOP = 10; // the dial's top, also in family.json

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The tally after each failure, up to the one that opens the breaker; a new window starts at zero.
function play(c, times, limit) {
  let interval = -1;
  let count = 0;
  const steps = [];
  for (const at of times) {
    const now = Math.floor(at / c.window);
    if (now !== interval) [interval, count] = [now, 0];
    count++;
    steps.push({ at, count, open: count >= limit });
    if (count >= limit) break;
  }
  return steps;
}

// Which failure of the run opens the breaker, counted from 1; 0 when none does.
const opensOn = (c, times, limit) => {
  const steps = play(c, times, limit);
  return steps.at(-1).open ? steps.length : 0;
};

// Why a run never opens: its highest count, and the resets that cut it.
function never(c, limit) {
  const high = Math.max(...play(c, c.outage, limit).map((s) => s.count));
  const windows = [...new Set(c.outage.map((at) => Math.floor(at / c.window)))];
  const reset = windows.length === 1 ? ''
    : windows.length === 2 ? `restarted at ${windows[1] * c.window} s` : `restarts every ${c.window} s`;
  return { high: `${high} of ${limit}`, reset };
}

export function judge(c, answer) {
  const limit = answer?.limit;
  if (!Number.isInteger(limit) || limit < 1 || limit > TOP) return { correct: false };
  const blipOpens = opensOn(c, c.blip, limit);
  const outageOpens = opensOn(c, c.outage, limit);
  const { openBy } = c.goal;
  const calm = !blipOpens;
  const inTime = outageOpens > 0 && outageOpens <= openBy;
  const stuck = outageOpens ? null : never(c, limit);
  const notes = [
    calm ? 'Blip: the breaker stays closed, as asked.'
      : `Blip: the breaker opens at ${c.blip[blipOpens - 1]} s; it had to stay closed.`,
    outageOpens ? `Outage: it opens on failure ${outageOpens}; the goal is failure ${openBy} at latest.`
      : stuck.reset ? `Outage: never opens. The count ${stuck.reset}; its highest was ${stuck.high}.`
        : `Outage: never opens. There are too few failures: the count got to ${stuck.high}.`,
  ];
  return { correct: calm && inTime, calm, inTime, blipOpens, outageOpens, notes };
}

const limits = () => Array.from({ length: TOP }, (_, i) => i + 1);

export function solve(c) {
  const right = limits().filter((limit) => judge(c, { limit }).correct).map((limit) => ({ limit }));
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { limit: c.blip.length + 1 } },
    extremes: [{ limit: 1 }, { limit: TOP }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const limit = answer?.limit ?? 1;
  const frames = (run, name) => play(c, c[run], limit).map((s) => ({
    board: { token: 'breaker', badges: { breaker: s.open ? 'open' : 'closed', count: `${s.count} of ${limit}` } },
    note: `${name} ${s.at} s: count ${s.count} of ${limit}${s.open ? ', it opens' : ''}`,
  }));
  // Only the outage strip lights up: one strip can be followed.
  const all = [...frames('blip', 'Blip'), ...frames('outage', 'Outage').map((f, at) => ({ at, ...f }))];
  // The last frame carries the verdict.
  const { openBy } = c.goal;
  const blipOpens = opensOn(c, c.blip, limit);
  const outageOpens = opensOn(c, c.outage, limit);
  const correct = !blipOpens && outageOpens > 0 && outageOpens <= openBy;
  const last = all.at(-1);
  last.board.marks = { breaker: correct ? 'right' : 'wrong' };
  if (!outageOpens) {
    const { high, reset } = never(c, limit);
    last.note = reset ? `Never opens: count ${reset}, highest ${high}` : `Never opens: the count only gets to ${high}`;
  } else if (outageOpens > openBy) last.note = `Opens on failure ${outageOpens}: too late, goal is ${openBy} at latest`;
  else if (blipOpens) last.note = `Outage opens in time, but the blip opened it at ${c.blip[blipOpens - 1]} s`;
  else last.note = `Opens on failure ${outageOpens}, closed in the blip: it works`;
  return all;
}

const askOf = (goal) => `Set the fail limit: open by failure ${goal.openBy} of the outage, stay closed through the blip.`;

const tallest = (c, times) => Math.max(...play(c, times, Infinity).map((s) => s.count));

export function generate(seed, tag = 'breaker-state-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 500; tries++) {
    const window = [10, 15, 20, 30][int(4)];
    // Failures never land exactly on a reset.
    const run = (from, size) => {
      const times = [];
      for (let t = from; times.length < size; t += 1 + int(3)) {
        if (t % window === 0) t++;
        times.push(t);
      }
      return times;
    };
    const blip = run(window - 1 - int(6), 3 + int(4));
    const next = window * (3 + int(4));
    const outage = run(next + (hard ? window - 1 - int(5) : 1 + int(window - 1)), 6 + int(3));
    const c = { window, blip, outage };
    const top = tallest(c, blip) + 1 + (hard ? 0 : int(3));
    const first = opensOn(c, outage, top);
    // The outage has to reach `top`; at level 1 a reset must have cut its count on the way.
    if (!first || top > blip.length || (hard && first === top)) continue;
    const past = opensOn(c, outage, top + 1);
    const latest = Math.min(9, past ? past - 1 : 9);
    if (first > latest) continue;
    const goal = { openBy: first + int(latest - first + 1) };
    return { id: `breaker-state-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(goal), ...c, goal, limits: { limit: TOP } };
  }
  throw new Error(`breaker-state-cause: no case for seed ${seed}`);
}
