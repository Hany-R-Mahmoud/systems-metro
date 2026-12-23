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

function study(c, { machines: n, votes }) {
  const survives = elects(c, n, votes);
  const oneLeader = 2 * votes > n;
  const need = fewest(c);
  const least = n === need;
  return { survives, oneLeader, least, over: n > need, up: Math.max(n - lost(c, n), 0), correct: survives && oneLeader && least };
}

const valid = (c, answer) => [answer?.machines, answer?.votes].every((x) => Number.isInteger(x) && x >= 1 && x <= c.limits.machines);
const some = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`;

export function judge(c, answer) {
  if (!valid(c, answer)) return { correct: false };
  const { machines: n, votes } = answer;
  const { survives, oneLeader, least, over, up, correct } = study(c, answer);
  let terms = 'No term can have two leaders.';
  if (!oneLeader && over) terms = `${votes} of ${n} votes lets two lead one term; fewer nodes can meet the ask.`;
  else if (!oneLeader) terms = `With ${votes} of ${n} votes, two candidates can both lead one term.`;
  else if (over) terms = 'It uses more nodes than the fewest that can meet the ask.';
  const notes = [`${some(up, 'node')} left, ${some(votes, 'vote')} to lead: ${survives ? 'a leader is elected' : 'no leader'}.`, terms];
  return { correct, survives, oneLeader, fewest: least, notes };
}

// The worst failure and the vote after it, then one term with every node up and the voters split.
export function replay(c, answer) {
  if (!valid(c, answer)) return [{ board: { marks: { a: 'wrong' } }, note: 'No numbers set' }];
  const { machines: n, votes } = answer;
  const s = study(c, answer);
  const rack = c.racks ? Math.min(Math.ceil(n / c.racks), n) : 0;
  const more = Math.min(c.extra, n - rack);
  const frames = [];
  const add = (note, up, gone, more_ = {}) => frames.push({
    board: { off: gone ? ['gone'] : [], badges: { up: `${up} up`, gone: `${gone} lost`, ...more_.badges }, marks: more_.marks ?? {} }, note });
  add(c.racks ? `${some(n, 'node')}, dealt to ${c.racks} racks in turn` : `${some(n, 'node')}, all up`, n, 0);
  if (c.racks) add(`The fullest rack is lost: ${some(rack, 'node')}`, n - rack, rack);
  if (more) add(`${some(more, c.racks ? 'more node' : 'node')} lost`, n - rack - more, rack + more);
  add(s.survives ? `A asks the ${s.up} still up and gets ${votes}: A leads` : `A needs ${some(votes, 'vote')}, only ${s.up} can vote: no leader`,
    s.up, n - s.up, { badges: { a: some(s.survives ? votes : s.up, 'vote') }, marks: { a: s.survives ? 'right' : 'wrong' } });
  let split = `${votes} votes needed, ${some(n, 'node')}: no one can lead`;
  const badges = { a: some(Math.min(votes, n), 'vote'), b: '0 votes' };
  if (!s.oneLeader) {
    split = `All up, voters split: A gets ${votes}, B gets ${votes}. Both lead`;
    badges.b = some(votes, 'vote');
  } else if (votes <= n) {
    split = `All up, A gets ${votes}: ${n - votes} left for B. No second leader`;
    badges.b = some(n - votes, 'vote');
  }
  add(split, n, 0, { badges, marks: { b: s.oneLeader ? 'right' : 'wrong' } });
  let verdict = 'Elects after the loss, one leader per term, fewest nodes';
  if (!s.survives && !s.oneLeader) verdict = 'No leader after the loss, and a term can have two';
  else if (!s.survives) verdict = 'No leader after the loss';
  else if (!s.oneLeader) verdict = 'A term can have two leaders';
  else if (s.over) verdict = 'It works, but uses more nodes than needed';
  frames.push({ board: { marks: { a: s.survives ? 'right' : 'wrong', b: s.oneLeader ? 'right' : 'wrong', up: s.over ? 'wrong' : 'right' } }, note: verdict });
  return frames;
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
  const random = mulberry32(seed >>> 0);
  const int = (k) => Math.floor(random() * k);
  let racks = 0;
  let extra;
  let limits = LIMITS;
  if (level === 1) {
    const mixes = MIXES.filter((c) => c.racks && c.extra);
    ({ racks, extra } = mixes[int(mixes.length)]);
  } else {
    // A retry stays with single nodes. The nodes on offer vary too, which changes no answer.
    extra = 1 + int(3);
    limits = { machines: 9 + int(7) };
  }
  let lossText = '1 rack';
  if (!racks) lossText = some(extra, 'node');
  else if (extra) lossText = `1 rack and ${some(extra, 'more node')}`;
  const rackFacts = racks ? [`${racks}; nodes are dealt to them in turn`] : [];
  const ask = `Use the fewest nodes: still elect after losing ${lossText}, and never two leaders in a term.`;
  return { id: `quorum-size-cause-seed-${seed}`, tag, rules: RULES, ask, racks, extra, rackFacts, lossText, goal: { leadersPerTerm: 1 }, limits };
}
