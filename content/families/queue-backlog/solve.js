const ASK = 'Set how long the line is at the end, and how long a new request then waits.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  // Periods in order; spare capacity never takes the line below empty, so it is not saved up.
  let backlog = 0;
  for (const p of [c.quiet, c]) if (p) backlog = Math.max(0, backlog + (p.arrivals - c.capacity) * p.seconds);
  return { answer: { backlog, waitSeconds: backlog / c.capacity }, rules: ['K301', 'K302'] };
}

export function generate(seed, tag = 'queue-backlog', level = 0) {
  const random = mulberry32(seed >>> 0);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const capacity = pick([20, 40, 50, 80, 100, 150, 200, 250]);
  const seconds = pick(level ? [10, 20, 30, 40, 50, 60] : [10, 20, 30, 40, 50, 60, 90, 120]);
  let arrivals;
  if (!level && random() < 0.15) {
    arrivals = capacity - pick([0, 5, 10]);
  } else {
    // Only whole waits, and line lengths the dial can reach.
    const extras = [];
    for (let extra = 5; extra <= capacity * 2; extra += 5) {
      const backlog = extra * seconds;
      if (backlog <= 5000 && backlog % 10 === 0 && backlog % capacity === 0 && backlog / capacity <= 60) extras.push(extra);
    }
    arrivals = capacity + (extras.length ? pick(extras) : 0);
  }
  const c = { id: `queue-backlog-seed-${seed}`, tag, rules: ['K301', 'K302'], ask: ASK, capacity, arrivals, seconds };
  if (level) c.quiet = { arrivals: capacity - pick([5, 10]), seconds: pick([10, 20, 30, 40]) };
  const { backlog, waitSeconds } = solve(c).answer;
  const q = c.quiet;
  c.board = {
    start: { backlog: backlog === 1000 ? 500 : 1000, waitSeconds: waitSeconds === 20 ? 10 : 20 },
    arriving: q ? `${q.arrivals}, then ${arrivals} a second` : `${arrivals} a second`,
    lasting: q ? `${q.seconds} s, then ${seconds} s` : `${seconds} s`,
  };
  return c;
}
