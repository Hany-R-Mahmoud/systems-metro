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

export function judge(c, answer) {
  const weights = c.servers.map((s) => answer?.[s.id]);
  if (!weights.every((w) => Number.isInteger(w) && w >= 0 && w <= c.limit)) return { correct: false };
  const total = weights.reduce((a, b) => a + b, 0);
  const sharesRight = total > 0 && c.servers.every((s, i) => {
    const [top, bottom] = parts(s.share);
    return weights[i] * bottom === top * total; // whole numbers, so exact
  });
  let shares = total ? 'Every server gets its share.' : 'No server gets any requests.';
  if (total && !sharesRight) {
    const i = c.servers.findIndex((s, n) => {
      const [top, bottom] = parts(s.share);
      return weights[n] * bottom !== top * total;
    });
    const w = weights[i];
    const by = gcd(w, total);
    const got = w === 0 ? 'no requests' : w === total ? 'all requests' : `${w / by}/${total / by} of requests`;
    shares = `Server ${c.servers[i].id} gets ${got}; asked: ${c.servers[i].share}.`;
  }
  const notes = [`Weights add up to ${total}, at most ${c.limit} allowed.`, shares];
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
  const ask = `Set the weights so each server gets its share, with weights totalling at most ${limit}.`;
  return { id: `weight-share-cause-seed-${seed}`, tag, rules: ['K305'], ask, limit, servers };
}
