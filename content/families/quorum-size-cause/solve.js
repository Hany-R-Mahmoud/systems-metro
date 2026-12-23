// Cause step of rules K811 and K817: size a cluster and its vote count for the asked failures.
const BELIEF = 'Half of the machines is enough votes to make a leader.';
const RULES = ['K811', 'K817'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The worst failure takes the fullest rack and the extra machines.
const lost = (c, n) => (c.racks ? Math.ceil(n / c.racks) : 0) + c.extra;
const elects = (c, n, votes) => n - lost(c, n) >= votes;
const sizes = (c) => Array.from({ length: c.limits.machines }, (_, i) => i + 1);
// The smallest cluster that can meet both: more than half of it is still up.
const fewest = (c) => sizes(c).find((n) => elects(c, n, Math.floor(n / 2) + 1));

export function judge(c, answer) {
  const { machines: n, votes } = answer ?? {};
  const valid = [n, votes].every((x) => Number.isInteger(x) && x >= 1 && x <= c.limits.machines);
  if (!valid) return { correct: false };
  const survives = elects(c, n, votes);
  const oneLeader = 2 * votes > n;
  const least = n === fewest(c);
  const up = Math.max(n - lost(c, n), 0);
  let terms = 'No term can have two leaders.';
  if (!oneLeader) terms = `With ${votes} of ${n} votes, two candidates can both lead one term.`;
  else if (survives && !least) terms = `It works, but fewer than ${n} machines can do it too.`;
  const notes = [
    `${up} ${up === 1 ? 'machine' : 'machines'} left, ${votes} ${votes === 1 ? 'vote' : 'votes'} to lead: ${survives ? 'a leader is elected' : 'no leader'}.`,
    terms,
  ];
  return { correct: survives && oneLeader && least, survives, oneLeader, fewest: least, notes };
}

export function solve(c) {
  const n = fewest(c);
  const right = sizes(c).map((votes) => ({ machines: n, votes })).filter((a) => judge(c, a).correct);
  const half = sizes(c).find((m) => m % 2 === 0 && elects(c, m, m / 2));
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { machines: half, votes: half / 2 } },
    extremes: [{ machines: 1, votes: 1 }, { machines: c.limits.machines, votes: c.limits.machines }],
    rule: 'K817',
  };
}

export const accepts = (c) => solve(c).accepts;

const LIMITS = { machines: 15 };
// Every mix of racks and extra failures that some cluster within the limit can meet.
const MIXES = [0, 3, 4, 5, 6, 7].flatMap((racks) => Array.from({ length: 8 }, (_, extra) => ({ racks, extra, limits: LIMITS })))
  .filter((c) => (c.racks || c.extra) && fewest(c));

export function generate(seed, tag = 'quorum-size-cause', level = 0) {
  const mixes = level === 1 ? MIXES.filter((c) => c.racks && c.extra) : MIXES;
  const { racks, extra } = mixes[Math.floor(mulberry32(seed >>> 0)() * mixes.length)];
  const some = (k, word) => `${k} ${word}${k > 1 ? 's' : ''}`;
  let lossText = '1 rack';
  if (!racks) lossText = some(extra, 'machine');
  else if (extra) lossText = `1 rack and ${some(extra, 'more machine')}`;
  const rackText = racks ? `${racks}; machines are dealt to them in turn` : 'none: machines fail one by one';
  const ask = `Use the fewest machines: still elect after losing ${lossText}, and never two leaders in a term.`;
  return { id: `quorum-size-cause-seed-${seed}`, tag, rules: RULES, ask, racks, extra, rackText, lossText, goal: { leadersPerTerm: 1 }, limits: LIMITS };
}
