const ASK = 'For each query, tap every shard that has to be asked.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rulesFor = (scheme) => (scheme === 'range' ? ['K613'] : ['K614', 'K615']);

export function solve(c) {
  const ids = (shards) => shards.map((s) => s.id);
  const parts = c.queries.map((q) => {
    if (q.type === 'one') {
      const value = c.scheme === 'range' ? q.key : q.hash;
      return ids(c.shards.filter((s) => s.lo <= value && value <= s.hi));
    }
    return ids(c.scheme === 'hash' ? c.shards : c.shards.filter((s) => s.lo <= q.hi && q.lo <= s.hi));
  });
  return { answer: { parts }, rules: rulesFor(c.scheme) };
}

export function generate(seed, tag = 'shard-reach', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const scheme = random() < 0.5 ? 'range' : 'hash';
  const count = level ? 4 : 3;
  let widths;
  do {
    widths = Array.from({ length: count - 1 }, () => 14 + int(25));
    widths.push(100 - widths.reduce((a, b) => a + b, 0));
  } while (widths[count - 1] < 14);
  let lo = 0;
  const shards = widths.map((w, i) => {
    const shard = { id: `s${i + 1}`, lo, hi: lo + w - 1 };
    lo += w;
    return shard;
  });
  const bound = () => shards[int(count)][random() < 0.5 ? 'lo' : 'hi'];
  const one = () => {
    const key = level ? bound() : int(100);
    const hash = level ? bound() : int(100);
    const label = scheme === 'range' ? `Key ${key}` : `Key ${key}, hash ${hash}`;
    return { type: 'one', key, hash, label };
  };
  const span = () => {
    let from = int(70);
    let to = from + 3 + int(28);
    if (level) {
      // one key over a bound: the first key of the next shard, or the last of the one before
      const i = int(count - 1);
      const width = 3 + int(8);
      [from, to] = random() < 0.5
        ? [shards[i + 1].lo - width, shards[i + 1].lo]
        : [shards[i].hi, shards[i].hi + width];
    }
    return { type: 'span', lo: from, hi: to, label: `Keys ${from} to ${to}` };
  };
  const queries = [one(), span()];
  if (random() < 0.5) queries.push(span());
  if (random() < 0.5) queries.reverse();
  return { id: `shard-reach-seed-${seed}`, tag, rules: rulesFor(scheme), ask: ASK, scheme, shards, queries };
}
