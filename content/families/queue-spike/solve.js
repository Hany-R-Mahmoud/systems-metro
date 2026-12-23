const ASK = 'Set the longest the line gets and how many still wait at the end.';
const ASK_LOST = 'Set the longest the line gets, how many still wait at the end, and how many are lost.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const line = [];
  let waiting = 0;
  let lost = 0;
  for (const a of c.arrivals) {
    waiting = Math.max(0, waiting + a - c.rate);
    if (c.limit !== null && waiting > c.limit) {
      lost += waiting - c.limit;
      waiting = c.limit;
    }
    line.push(waiting);
  }
  const answer = { longest: Math.max(...line), left: waiting };
  if (c.limit === null) return { answer, rules: ['K702'], line };
  return { answer: { ...answer, lost }, rules: ['K702', 'K703'], line };
}

export const board = (c) => ({ holds: c.limit === null ? 'no limit' : `${c.limit} at the count` });

const dials = (limit) => [
  { id: 'longest', label: 'Longest line', start: 0 },
  { id: 'left', label: 'Waiting at the end', start: 0 },
  ...(limit === null ? [] : [{ id: 'lost', label: 'Lost', start: 0 }]),
];

// A second with spare capacity, then a burst: banking the spare one gives a wrong answer.
function quietThenBurst({ rate, arrivals }) {
  let waiting = 0;
  let quiet = false;
  for (const a of arrivals) {
    if (quiet && a > rate) return true;
    if (waiting + a < rate) quiet = true;
    waiting = Math.max(0, waiting + a - rate);
  }
  return false;
}

export function generate(seed, tag = 'queue-spike', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let rate;
  let arrivals;
  let limit = null;
  let ok;
  do {
    rate = 2 + int(4);
    arrivals = Array.from({ length: 5 + int(2) }, () => int(13));
    const open = solve({ rate, arrivals, limit: null }).answer;
    ok = quietThenBurst({ rate, arrivals }) && open.left > 0 && (level !== 1 || open.longest > 3);
    if (ok && level === 1) {
      limit = 2 + int(open.longest - 2);
      // Some arrivals drain the line at every limit, so a failed pick draws new arrivals.
      ok = solve({ rate, arrivals, limit }).answer.left > 0;
    }
  } while (!ok);
  const c = {
    id: `queue-spike-seed-${seed}`, tag, rules: solve({ rate, arrivals, limit }).rules,
    ask: limit === null ? ASK : ASK_LOST, rate, arrivals, limit, dials: dials(limit),
  };
  return { ...c, board: board(c) };
}
