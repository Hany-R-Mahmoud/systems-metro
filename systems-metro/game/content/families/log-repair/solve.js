const ASK = 'Add the slots the leader tries to match, in turn, then those the follower drops.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  let match = 0;
  while (match < c.leader.length && c.leader[match] === c.follower[match]) match++;
  const tried = [];
  for (let slot = c.leader.length; slot >= match; slot--) tried.push(`s${slot}`);
  const dropped = c.follower.slice(match).map((_, i) => `s${match + i + 1}`);
  return { answer: { parts: [tried, dropped] }, tried, dropped, match, rules: ['K815', 'K816'] };
}

export function board(c) {
  const strip = (label, log) => ({ label, items: log.map((term, i) => ({ label: `term ${term}`, sub: `slot ${i + 1}` })) });
  return { strips: [strip("Leader's log", c.leader), strip("Follower's log", c.follower)] };
}

export function generate(seed, tag = 'log-repair', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const length = 4 + int(level === 1 ? 3 : 3);
  const match = level === 1 ? 1 + int(length - 3) : 1 + int(length - 1);
  const other = level === 1 ? length + 1 + int(7 - length) : match + 1 + int(7 - match);
  const shared = [1];
  while (shared.length < match) shared.push(shared.at(-1) + (int(3) === 0 ? 1 : 0));
  // After the match one log gets newer terms than the other, so no term starts in both.
  const last = shared.at(-1);
  const grow = (from, to, start) => {
    const log = [...shared];
    let term = start;
    while (log.length < to) {
      log.push(term);
      if (log.length > from && int(4) === 0) term++;
    }
    return log;
  };
  const followerFirst = int(2) === 0;
  // The older tail may carry on the last shared term; the newer tail starts above the older one.
  const older = grow(match, followerFirst ? other : length, last + int(2));
  const newer = grow(match, followerFirst ? length : other, older.at(-1) + 1);
  const [follower, leader] = followerFirst ? [older, newer] : [newer, older];
  const c = { id: `log-repair-seed-${seed}`, tag, rules: ['K815', 'K816'], ask: ASK, leader, follower };
  return { ...c, board: board(c) };
}
