// Cause step of rule K305: set weights that give each server its asked share.
const BELIEF = "A server's weight is the bottom number of its share.";

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// "3/4" or "0" as [top, bottom]
const parts = (share) => {
  const [top, bottom = 1] = share.split('/').map(Number);
  return [top, bottom];
};
const each = (c, value) => Object.fromEntries(c.servers.map((s) => [s.id, value(s)]));

// "3/4 of requests" for a weight out of the total
function shareOf(w, total) {
  if (w === 0) return 'no requests';
  if (w === total) return 'all requests';
  return `${w / gcd(w, total)}/${total / gcd(w, total)} of requests`;
}

const offShare = (c, weights, total) => c.servers.findIndex((s, i) => {
  const [top, bottom] = parts(s.share);
  return weights[i] * bottom !== top * total; // whole numbers, so exact
});

export function judge(c, answer) {
  const weights = c.servers.map((s) => answer?.[s.id]);
  if (!weights.every((w) => Number.isInteger(w) && w >= 0 && w <= c.limit)) return { correct: false };
  const total = weights.reduce((a, b) => a + b, 0);
  const i = offShare(c, weights, total);
  const sharesRight = total > 0 && i < 0;
  let shares = total ? 'Every server gets its share.' : 'No server gets any requests.';
  if (total && !sharesRight) shares = `Server ${c.servers[i].id} gets ${shareOf(weights[i], total)}; asked: ${c.servers[i].share}.`;
  const notes = [`Total weight is ${total}, at most ${c.limit} allowed.`, shares];
  return { correct: sharesRight && total <= c.limit, total, sharesRight, notes };
}

export function solve(c) {
  // every setting of the dials, the first dial turning slowest
  const settings = c.servers.reduce((all, s) => all.flatMap((a) => Array.from({ length: c.limit + 1 }, (_, w) => ({ ...a, [s.id]: w }))), [{}]);
  const right = settings.filter((answer) => judge(c, answer).correct);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: each(c, (s) => (parts(s.share)[0] ? parts(s.share)[1] : 0)) },
    extremes: [each(c, () => 0), each(c, () => c.limit)],
    rule: 'K305',
  };
}

export const accepts = (c) => solve(c).accepts;

const TURNS = 12; // one frame a request fits up to here, with the first and last frame

// As many requests as the total weight: servers take turns in list order until each has had its weight.
export function replay(c, answer) {
  const weights = c.servers.map((s) => answer?.[s.id] ?? 0);
  const total = weights.reduce((a, b) => a + b, 0);
  const got = weights.map(() => 0);
  const badges = () => Object.fromEntries(c.servers.map((s, i) => [s.id, `${got[i]} of ${total}`]));
  const step = (i, note) => ({ at: i, board: { token: c.servers[i].id, badges: badges() }, note });
  const frames = [{
    board: { badges: badges() },
    note: total ? `Total weight ${total}: follow ${total} ${total === 1 ? 'request' : 'requests'}`
      : 'All weights are 0: no server takes a request',
  }];
  if (total <= TURNS) {
    let n = 0;
    for (let turn = 0; turn < Math.max(...weights); turn++) {
      c.servers.forEach((s, i) => {
        if (weights[i] <= turn) return;
        got[i]++;
        frames.push(step(i, `Request ${++n} goes to Server ${s.id}`));
      });
    }
  } else {
    c.servers.forEach((s, i) => {
      got[i] = weights[i];
      frames.push(step(i, `Server ${s.id} takes ${weights[i]} of the ${total} requests`));
    });
  }
  const i = offShare(c, weights, total);
  const over = total > c.limit;
  const end = !total ? 'Wrong: all weights are 0, so no server gets requests'
    : i >= 0 && over ? `Wrong: shares off, and total weight ${total} is over ${c.limit}`
      : i >= 0 ? `Wrong: Server ${c.servers[i].id} gets ${shareOf(weights[i], total)}, asked ${c.servers[i].share}`
        : over ? `Wrong: shares fit, but total weight ${total} is over ${c.limit}`
          : `Right: every share is met, total weight ${total} of ${c.limit}`;
  frames.push({ board: { badges: badges() }, note: end });
  return frames;
}

export function generate(seed, tag = 'weight-share-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const count = level === 1 ? 3 : 2 + int(2);
  const weights = Array.from({ length: count }, () => 1 + int(level === 1 ? 5 : 4));
  if (weights.every((w) => w === weights[0])) weights[0] += 1; // an equal split asks nothing
  const by = weights.reduce(gcd);
  const small = weights.map((w) => w / by);
  const total = small.reduce((a, b) => a + b, 0);
  // level 1: one server must get nothing, and only the smallest total fits
  if (level === 1) small.splice(int(count + 1), 0, 0);
  const limit = level === 1 ? total : total * (1 + int(total > 6 ? 1 : 2)) + int(2);
  const servers = small.map((w, i) => ({ id: 'ABCD'[i], share: w ? `${w / gcd(w, total)}/${total / gcd(w, total)}` : '0' }));
  const ask = `Set the weights so each server gets its share, with a total weight of at most ${limit}.`;
  return { id: `weight-share-cause-seed-${seed}`, tag, rules: ['K305'], ask, limit, servers };
}
