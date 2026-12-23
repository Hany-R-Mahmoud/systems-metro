// Cause step of K904 to K906: set a timeout that cuts few healthy calls and never uses up the threads.
const BELIEF = 'A longer timeout is always safer, because fewer healthy calls get cut off.';
const RULES = ['K904', 'K905', 'K906'];
const LOW = 50; // the dial's ends, also in family.json
const HIGH = 3000;
const STEP = 10;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Healthy calls cut off, and the most calls waiting at once when nothing is answered.
const outcome = (c, timeout) => ({
  cut: c.times.filter((ms) => ms > timeout).length,
  waiting: Math.ceil(timeout / c.gap),
});

export function judge(c, answer) {
  const timeout = answer?.timeout;
  if (!Number.isInteger(timeout) || timeout < LOW || timeout > HIGH || timeout % STEP) return { correct: false };
  const { cut, waiting } = outcome(c, timeout);
  const fewCut = cut <= c.goal.maxCut;
  const freed = waiting <= c.goal.maxWaiting;
  const notes = [
    `${cut} healthy ${cut === 1 ? 'call' : 'calls'} cut off, ${c.goal.maxCut} allowed.`,
    `Server hung: ${waiting} ${waiting === 1 ? 'call waits' : 'calls wait'} at once, ${c.goal.maxWaiting} threads to spare.`,
  ];
  return { correct: fewCut && freed, cut, waiting, fewCut, freed, notes };
}

const settings = () => Array.from({ length: (HIGH - LOW) / STEP + 1 }, (_, i) => LOW + i * STEP);

export function solve(c) {
  const right = settings().filter((timeout) => judge(c, { timeout }).correct).map((timeout) => ({ timeout }));
  return {
    answer: right[0],
    accepts: right.length <= 50 ? right : [right[0], right[right.length >> 1], right.at(-1)],
    belief: { text: BELIEF, answer: { timeout: Math.max(...c.times) } },
    extremes: [{ timeout: LOW }, { timeout: HIGH }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const timeout = answer?.timeout ?? LOW;
  let cut = 0;
  const frames = c.times.map((ms, at) => {
    const over = ms > timeout;
    if (over) cut++;
    return {
      at,
      board: { token: over ? 'caller' : 'server', badges: { caller: `cut ${cut}` } },
      note: over ? `${ms} ms: past ${timeout} ms, cut off` : `${ms} ms: answered in time`,
    };
  });
  const { waiting } = outcome(c, timeout);
  const mark = (ok) => (ok ? 'right' : 'wrong');
  return [...frames, {
    board: {
      token: 'caller', badges: { caller: `cut ${cut}`, server: `${waiting} waiting` },
      marks: { caller: mark(cut <= c.goal.maxCut), server: mark(waiting <= c.goal.maxWaiting) },
    },
    note: `Hung: ${waiting} ${waiting === 1 ? 'call waits' : 'calls wait'}, at most ${c.goal.maxWaiting} may wait`,
  }];
}

const askOf = (goal) => `Set a timeout: cut at most ${goal.maxCut} of these calls; with the server hung, at most ${goal.maxWaiting} wait at once.`;

export function generate(seed, tag = 'timeout-cut-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 500; tries++) {
    const k = hard ? 1 : 1 + int(3);
    const base = 60 + STEP * int(30);
    const slow = k + int(2);
    const times = Array.from({ length: 10 }, (_, i) => base + STEP * (i < slow ? 30 + int(150) : int(20)));
    for (let i = times.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [times[i], times[j]] = [times[j], times[i]];
    }
    const low = [...times].sort((a, b) => a - b)[9 - k];
    const high = low + STEP * int(hard ? 4 : 40);
    const gaps = [20, 25, 30, 40, 50, 60, 70, 80, 100].filter((g) => high % g === 0 && high / g >= 2 && high / g <= 40);
    // The slowest call must be too long to wait for.
    if (!gaps.length || high >= Math.max(...times)) continue;
    const gap = gaps[int(gaps.length)];
    const goal = { maxCut: k, maxWaiting: high / gap };
    return { id: `timeout-cut-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(goal), times, gap, goal, limits: { timeout: HIGH } };
  }
  throw new Error(`timeout-cut-cause: no case for seed ${seed}`);
}
