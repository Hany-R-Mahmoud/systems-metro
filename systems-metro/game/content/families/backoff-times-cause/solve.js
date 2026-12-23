// Cause step of K907 and K910: set the tries and the first wait so that a try succeeds in time.
const BELIEF = 'A short first wait with every allowed try is always the safest choice.';
const RULES = ['K907', 'K910'];
const MOST_TRIES = 8; // the dials' tops, also in family.json
const LONGEST_FIRST = 10;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The second of each try, up to and including the first good one.
function play(c, tries, first) {
  const times = [0];
  while (times.at(-1) < c.outage && times.length < tries) {
    times.push(times.at(-1) + Math.min(c.cap, first * 2 ** (times.length - 1)));
  }
  return times;
}

const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
const readable = (a) => whole(a?.tries, 1, MOST_TRIES) && whole(a?.firstWait, 0, LONGEST_FIRST);
const count = (n) => `${n} ${n === 1 ? 'try' : 'tries'}`;

export function judge(c, answer) {
  if (!readable(answer)) return { correct: false };
  const { maxTries, deadline } = c.goal;
  const last = play(c, answer.tries, answer.firstWait).at(-1);
  const through = last >= c.outage;
  const withinLimit = answer.tries <= maxTries;
  const inTime = through && last <= deadline;
  const limitNote = `Up to ${count(answer.tries)} allowed by your setting, ${maxTries} allowed by the goal.`;
  const timeNote = !through ? `Last try at ${last} s is too early: the service is back only from ${c.outage} s.`
    : !inTime ? `Back from ${c.outage} s, but the try at ${last} s is too late for ${deadline} s.`
      : `It gets through at ${last} s, needed by ${deadline} s.`;
  // The last sentence is the one that failed.
  const notes = inTime && !withinLimit ? [timeNote, limitNote] : [limitNote, timeNote];
  return { correct: withinLimit && inTime, withinLimit, through, inTime, notes };
}

const pairs = () => Array.from({ length: LONGEST_FIRST + 1 }, (_, firstWait) => firstWait)
  .flatMap((firstWait) => Array.from({ length: MOST_TRIES }, (_, i) => ({ tries: i + 1, firstWait })));

export function solve(c) {
  const right = pairs().filter((a) => judge(c, a).correct);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { tries: c.goal.maxTries, firstWait: 1 } },
    extremes: [{ tries: 1, firstWait: 0 }, { tries: MOST_TRIES, firstWait: LONGEST_FIRST }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const { tries, firstWait } = readable(answer) ? answer : { tries: 1, firstWait: 0 };
  const { maxTries, deadline } = c.goal;
  const times = play(c, tries, firstWait);
  return times.map((now, i) => {
    const good = now >= c.outage;
    const board = {
      token: good ? 'server' : 'client',
      badges: { client: `try ${i + 1} at ${now} s`, server: good ? 'up' : 'down', timer: `wait ${now - (times[i - 1] ?? 0)} s` },
    };
    let note = good ? `Try ${i + 1} at ${now} s gets through` : `Try ${i + 1} at ${now} s: the service is down`;
    if (i === times.length - 1) {
      board.marks = { server: good && now <= deadline && tries <= maxTries ? 'right' : 'wrong' };
      if (!good) note = `Try ${i + 1} at ${now} s: too early, back only from ${c.outage} s`;
      else if (now > deadline) note = `Try ${i + 1} gets through at ${now} s: too late for ${deadline} s`;
      else if (tries > maxTries) note = `Through at ${now} s, but ${tries} tries set: ${maxTries} allowed`;
    }
    return { board, note };
  });
}

const askOf = (goal) => `Set tries and first wait: get through by ${goal.deadline} s, allowing at most ${goal.maxTries} tries in all.`;

export function generate(seed, tag = 'backoff-times-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let attempt = 0; attempt < 500; attempt++) {
    const maxTries = 3 + int(hard ? 2 : 4);
    const c = { outage: 5 + int(36), cap: [6, 8, 10, 12, 15, 20, 30, 60][int(8)] };
    // For each first wait: the tries up to its good one, when it gets one within the limit.
    const good = Array.from({ length: LONGEST_FIRST + 1 }, (_, w) => play(c, maxTries, w))
      .filter((times) => times.at(-1) >= c.outage);
    if (!good.length) continue;
    // At level 1 the deadline is the very second of a good try.
    const deadline = hard ? good[int(good.length)].at(-1) : c.outage + int(12);
    const inTime = good.filter((times) => times.at(-1) <= deadline);
    const right = inTime.reduce((sum, times) => sum + maxTries - times.length + 1, 0);
    if (!right || right > (hard ? 5 : 29)) continue;
    const goal = { deadline, maxTries };
    const made = { ...c, goal };
    if (judge(made, { tries: maxTries, firstWait: 1 }).correct) continue;
    return { id: `backoff-times-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(goal), ...made, limits: { tries: MOST_TRIES, firstWait: LONGEST_FIRST } };
  }
  throw new Error(`backoff-times-cause: no case for seed ${seed}`);
}
