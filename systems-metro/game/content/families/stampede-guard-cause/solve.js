// Cause step of K413 to K415: set the lock's wait limit so that few callers read and none is answered late.
const BELIEF = 'A caller is answered within the wait limit, so the limit can equal the time allowed.';
const RULES = ['K413', 'K414', 'K415'];
const LONGEST = 1000; // the dial's top and step, also in family.json
const STEP = 10;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One entry per caller: what it does and how long it takes to be answered.
function play(c, limit) {
  let reads = 0;
  return c.arrivalsMs.map((atMs, i) => {
    const left = Math.max(c.fetchMs - atMs, 0);
    const did = i === 0 ? 'first' : left === 0 ? 'hit' : left > limit ? 'gave-up' : 'waited';
    if (did === 'first' || did === 'gave-up') reads++;
    return { atMs, did, reads, ms: did === 'gave-up' ? limit + c.readMs : left };
  });
}

// The first caller loads the item; the time limit is for those who come after it.
const lateOnes = (c, steps) => steps.filter((s) => s.did !== 'first' && s.ms > c.maxCallerMs).map((s) => s.atMs);

export function judge(c, answer) {
  const limit = answer?.waitLimitMs;
  if (!Number.isInteger(limit) || limit < 0 || limit > LONGEST || limit % STEP) return { correct: false };
  const steps = play(c, limit);
  const reads = steps.at(-1).reads;
  const late = lateOnes(c, steps);
  const notes = [
    `${reads} database ${reads === 1 ? 'read' : 'reads'}, ${c.maxReads} allowed.`,
    late.length ? `${late.length} later ${late.length === 1 ? 'caller is' : 'callers are'} answered after more than ${c.maxCallerMs} ms.`
      : `Every later caller is answered within ${c.maxCallerMs} ms.`,
  ];
  return { correct: reads <= c.maxReads && !late.length, reads, late, notes };
}

const limits = () => Array.from({ length: LONGEST / STEP + 1 }, (_, i) => i * STEP);

export function solve(c) {
  const right = limits().map((waitLimitMs) => ({ waitLimitMs })).filter((answer) => judge(c, answer).correct);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { waitLimitMs: c.maxCallerMs } },
    extremes: [{ waitLimitMs: 0 }, { waitLimitMs: LONGEST }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const steps = play(c, answer?.waitLimitMs ?? 0);
  const { reads } = steps.at(-1);
  const late = lateOnes(c, steps).length;
  const frames = steps.map((s, at) => ({
    at,
    board: {
      token: s.did === 'first' || s.did === 'gave-up' ? 'db' : s.did === 'hit' ? 'cache' : 'lock',
      badges: { db: `reads ${s.reads}` },
    },
    note: {
      first: `${s.atMs} ms: takes the lock and reads the database`,
      'gave-up': `${s.atMs} ms: gives up, reads, answered after ${s.ms} ms`,
      waited: `${s.atMs} ms: waits, answered after ${s.ms} ms`,
      hit: `${s.atMs} ms: finds the new copy`,
    }[s.did],
  }));
  return [...frames, {
    board: { badges: { db: `reads ${reads}` } },
    note: `Reads: ${reads}, ${c.maxReads} allowed. Callers over ${c.maxCallerMs} ms: ${late}`,
  }];
}

const askOf = (c) => `Set the lock's wait limit: at most ${c.maxReads} database reads, no later caller over ${c.maxCallerMs} ms.`;

export function generate(seed, tag = 'stampede-guard-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 20000; tries++) {
    const readMs = STEP * (5 + int(26));
    const maxCallerMs = readMs + STEP * (10 + int(31));
    const fetchMs = Math.min(LONGEST, maxCallerMs + STEP * (10 + int(31)));
    const size = hard ? 9 + int(3) : 5 + int(3);
    const late = 1 + int(2); // callers who come after the copy is cached
    const times = new Set([0]);
    while (times.size < size - late) times.add(STEP * (1 + int(fetchMs / STEP - 1)));
    while (times.size < size) times.add(fetchMs + STEP * int(20));
    const arrivalsMs = [...times].sort((a, b) => a - b);
    const c = { fetchMs, readMs, maxCallerMs, arrivalsMs };
    // Fewest reads that still answer in time: the longest limit that lets a caller give up and read.
    const fewest = play(c, maxCallerMs - readMs).at(-1).reads;
    const made = { ...c, maxReads: fewest + (hard ? 0 : int(2)) };
    // Someone must be unable to wait for the copy, and a limit of 0 must cost too many reads.
    if (fetchMs - arrivalsMs[1] <= maxCallerMs || play(made, 0).at(-1).reads <= made.maxReads) continue;
    const right = solve(made).accepts.length;
    if (!right || right > (hard ? 4 : 20)) continue;
    return { id: `stampede-guard-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(made), ...made };
  }
  throw new Error(`stampede-guard-cause: no case for seed ${seed}`);
}
