// Cause step of K619 to K621: set R and W so reads see writes with copies down, without waiting too long.
const BELIEF = 'With copies down, R and W only need to add up to more than the copies still up.';
const RULES = ['K619', 'K620', 'K621'];
const ASK = 'Set R and W: reads surely see writes, both work with copies down, and the waiting fits.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// `copies` is sorted, so the worst case is that the fastest `down` copies are the ones down.
const waitFor = (c, count) => c.copies[c.down + count - 1];
const total = (c, r, w) => c.reads * waitFor(c, r) + c.writes * waitFor(c, w);

export function judge(c, answer) {
  const { r, w } = answer ?? {};
  if (![r, w].every((v) => Number.isInteger(v) && v >= 1 && v <= c.n)) return { correct: false };
  const overlap = r + w > c.n;
  const works = Math.max(r, w) <= c.n - c.down;
  const wait = works ? total(c, r, w) : null;
  const up = c.n - c.down;
  const stuck = r > up && w > up ? 'reads and writes' : r > up ? 'reads' : 'writes';
  const seen = overlap ? 'Reads are sure to see writes.'
    : `A read can miss a write: R + W is ${r + w}, not more than the ${c.n} copies.`;
  const time = works ? `Waiting: ${wait} ms in all, ${c.maxWait} ms allowed.`
    : `With ${up} ${up === 1 ? 'copy' : 'copies'} up, ${stuck} can't finish.`;
  // The ruling ends on the last note, so that one says why the answer failed, or that all goals are met.
  const notes = !works || wait > c.maxWait ? [seen, time]
    : overlap ? [time, 'All goals met: reads see writes, both work, waiting fits.'] : [time, seen];
  return { correct: overlap && works && wait <= c.maxWait, overlap, works, wait, notes };
}

function pairs(c) {
  const out = [];
  for (let r = 1; r <= c.n; r++) for (let w = 1; w <= c.n; w++) out.push({ r, w });
  return out;
}

// The quickest pair that adds up to one more than the copies still up.
function belief(c) {
  const up = c.n - c.down;
  return Array.from({ length: up }, (_, i) => ({ r: i + 1, w: up - i }))
    .reduce((best, p) => (total(c, p.r, p.w) < total(c, best.r, best.w) ? p : best));
}

export function solve(c) {
  const right = pairs(c).filter((p) => judge(c, p).correct);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: belief(c) },
    extremes: [{ r: 1, w: 1 }, { r: c.n, w: c.n }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

// The worst case: the fastest copies are down for the write, and the read hears as few written copies as it can.
export function replay(c, answer) {
  const { r = 1, w = 1 } = answer ?? {};
  const up = c.n - c.down;
  const ids = c.copies.map((_, i) => `c${i + 1}`);
  const written = w <= up ? ids.slice(c.down, c.down + w) : [];
  const read = r <= up ? [...ids.filter((id) => !written.includes(id)), ...written].slice(0, r) : [];
  const shared = read.filter((id) => written.includes(id)).length;
  const wrote = Object.fromEntries(written.map((id) => [id, 'written']));
  const copies = { ...wrote, ...Object.fromEntries(read.map((id) => [id, written.includes(id) ? 'reads new' : 'reads old'])) };
  const { correct, overlap, works, wait } = judge(c, { r, w });
  const late = works && wait > c.maxWait;
  const stuck = r > up && w > up ? 'nothing' : r > up ? 'reads' : 'writes';
  const end = correct ? `All goals met: reads see writes, ${wait} of ${c.maxWait} ms`
    : !works ? `Wrong: with ${up} ${up === 1 ? 'copy' : 'copies'} up, ${stuck} can't finish`
      : !overlap && late ? `Wrong: too slow, and a read can miss (R + W ${r + w}, copies ${c.n})`
        : !overlap ? `Wrong: R + W is ${r + w}, not more than ${c.n} copies: a read can miss`
          : `Wrong: waiting ${wait} ms, only ${c.maxWait} ms allowed`;
  return [
    { board: { off: ids.slice(0, c.down) }, note: `Worst for the waiting: the ${c.down === 1 ? 'fastest copy is' : `${c.down} fastest are`} down` },
    {
      board: { badges: wrote },
      note: written.length ? `Write: ${w} replies, waits ${waitFor(c, w)} ms` : `Write needs ${w} replies, only ${up} are up`,
    },
    {
      board: { off: [...ids].reverse().filter((id) => !read.includes(id)).slice(0, c.down), badges: copies },
      note: !read.length ? `Read needs ${r} replies, only ${up} are up`
        : `Read: ${r} replies, ${shared} of them took the write`,
    },
    { board: { badges: works ? { ...copies, app: `${wait} ms` } : copies }, note: end },
  ];
}

export function generate(seed, tag = 'quorum-pick-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 20000; tries++) {
    const n = hard || random() < 0.3 ? 7 : 5;
    const down = n === 7 ? 1 + int(2) : 1;
    const times = new Set();
    while (times.size < n) times.add(2 + int(59));
    const c = { copies: [...times].sort((a, b) => a - b), n, down, reads: 1 + int(12), writes: 1 + int(12), maxWait: 0 };
    const up = n - down;
    const safe = pairs(c).filter((p) => p.r + p.w > n && p.r <= up && p.w <= up);
    const costs = safe.map((p) => total(c, p.r, p.w)).sort((a, b) => a - b);
    // Level 1: only the quickest safe choice fits, and it takes exactly the time allowed.
    c.maxWait = hard ? costs[0] : costs[int(3)] + int(10);
    const right = pairs(c).filter((p) => judge(c, p).correct).length;
    // Both counts as high as they go must be too slow, or there is nothing to work out.
    if (!right || right > (hard ? 1 : Math.floor((n * n) / 3)) || judge(c, { r: up, w: up }).correct) continue;
    const board = { times: `${c.copies.join(', ')} ms` };
    return { id: `quorum-pick-cause-seed-${seed}`, tag, rules: RULES, ask: ASK, ...c, board };
  }
  throw new Error(`quorum-pick-cause: no case for seed ${seed}`);
}
