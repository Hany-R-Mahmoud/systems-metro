// Cause step of K1105 to K1107: set a repeat count that a login can afford and a thief cannot.
const BELIEF = 'A hash that cannot be reversed is safe however fast it is, so the lowest count will do.';
const RULES = ['K1105', 'K1106', 'K1107'];
const TOP = 100; // thousands of repeats, the dial's top, also in family.json

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One pass over the word list for every separate salt.
const passes = (c) => (c.salts === 'each' ? c.accounts : c.salts === 'mixed' ? c.own + 1 : 1);

// With the count in thousands: a login takes 1000 n / serverK ms, the thief wordsK n passes / thiefM s.
const loginMs = (c, n) => (1000 * n) / c.serverK;
const thiefSeconds = (c, n) => (c.wordsK * passes(c) * n) / c.thiefM;

// Rounded down: the limits are whole, so a time short of its limit never shows as reaching it.
const spell = (seconds) => {
  const s = Math.floor(seconds);
  return [s >= 60 && `${Math.floor(s / 60)} min`, (s % 60 || !s) && `${s % 60} s`].filter(Boolean).join(' ');
};

export function judge(c, answer) {
  const n = answer?.repeats;
  if (!Number.isInteger(n) || n < 1 || n > TOP) return { correct: false };
  const login = loginMs(c, n) <= c.maxMs;
  const thief = thiefSeconds(c, n) >= c.minMinutes * 60;
  const notes = [
    `A login takes ${Math.ceil(loginMs(c, n))} ms, ${c.maxMs} ms allowed.`,
    `The thief needs ${spell(thiefSeconds(c, n))}, at least ${c.minMinutes} min asked.`,
  ];
  return { correct: login && thief, login, thief, notes };
}

const counts = () => Array.from({ length: TOP }, (_, i) => i + 1);

export function solve(c) {
  const right = counts().filter((repeats) => judge(c, { repeats }).correct).map((repeats) => ({ repeats }));
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { repeats: 1 } },
    extremes: [{ repeats: 1 }, { repeats: TOP }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const n = answer?.repeats ?? 1;
  const login = loginMs(c, n) <= c.maxMs;
  const thief = thiefSeconds(c, n) >= c.minMinutes * 60;
  const ms = `${Math.ceil(loginMs(c, n))} ms`;
  const marks = { app: login ? 'right' : 'wrong' };
  return [
    {
      board: { token: 'app', badges: { app: ms }, marks },
      note: `A login takes ${ms}: ${login ? 'within' : 'over'} ${c.maxMs} ms`,
    },
    {
      board: {
        token: 'thief',
        badges: { app: ms, thief: spell(thiefSeconds(c, n)) },
        marks: { ...marks, thief: thief ? 'right' : 'wrong' },
      },
      note: `The thief needs ${spell(thiefSeconds(c, n))}: ${thief ? 'at least' : 'under'} ${c.minMinutes} min`,
    },
  ];
}

const askOf = (c) => `Set the repeats: login at most ${c.maxMs} ms; the thief needs at least ${c.minMinutes} min to try all words on all accounts.`;
const saltsOf = (c) => ({
  each: 'each account has its own',
  one: 'one for all accounts',
  mixed: `${c.own} have their own; the other ${c.accounts - c.own} share one`,
}[c.salts]);

export function generate(seed, tag = 'crack-cost-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const hard = level === 1;
  for (let tries = 0; tries < 20000; tries++) {
    const accounts = pick(hard ? [4, 5, 10] : [1, 2, 4, 5, 10]);
    const salting = hard ? { salts: 'mixed', own: 1 + int(accounts - 2) } : { salts: pick(['each', 'one']) };
    const made = {
      wordsK: pick([30, 60, 90, 120, 200]), accounts, ...salting,
      serverK: pick([50, 100, 200]), thiefM: pick([1, 2, 4, 5]),
    };
    const highest = 10 + int(90);
    made.maxMs = Math.ceil((100 * highest) / made.serverK) * 10;
    const hi = Math.floor((made.maxMs * made.serverK) / 1000);
    const aim = hi - int(hard ? 5 : 20);
    made.minMinutes = Math.floor((aim * made.wordsK * passes(made)) / (60 * made.thiefM));
    const lo = Math.ceil((made.minMinutes * 60 * made.thiefM) / (made.wordsK * passes(made)));
    const width = hi - lo + 1;
    // Both ends of the dial must fail, and the times must stay short to read.
    if (lo < 2 || hi >= TOP || made.minMinutes > 999 || width < (hard ? 1 : 2) || width > (hard ? 5 : 20)) continue;
    return {
      id: `crack-cost-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(made), ...made,
      board: { salts: saltsOf(made) },
    };
  }
  throw new Error(`crack-cost-cause: no case for seed ${seed}`);
}
