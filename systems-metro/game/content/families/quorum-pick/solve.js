const ASK = "Reads must see writes, in time. Set the busier side's count lowest, then the other.";
const RULES = ['K619', 'K620', 'K621'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const within = (copies, limit) => copies.filter((t) => t !== null && (limit === null || t <= limit)).length;

// null when no pair of counts is in time, or one of them would be 1 (where the dials start)
function counts(c) {
  const n = c.copies.length;
  const wMax = within(c.copies, c.writeLimit);
  const rMax = within(c.copies, c.readLimit);
  const busyMax = c.busy === 'reads' ? wMax : rMax;
  const busy = n - busyMax + 1;
  const other = n - busy + 1;
  const [r, w] = c.busy === 'reads' ? [busy, other] : [other, busy];
  return r >= 2 && w >= 2 && r <= rMax && w <= wMax ? { r, w } : null;
}

export function solve(c) {
  return { answer: counts(c), rules: RULES };
}

export function generate(seed, tag = 'quorum-pick', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  for (;;) {
    const n = random() < 0.8 ? 5 : 3;
    const downs = level ? 1 + int(n === 5 ? 2 : 1) : int(n === 5 ? 3 : 2);
    const copies = Array.from({ length: n }, () => 2 + int(79));
    for (let left = downs; left > 0;) {
      const i = int(n);
      if (copies[i] !== null) { copies[i] = null; left -= 1; }
    }
    const up = copies.filter((t) => t !== null);
    // level 1 puts each limit exactly on a reply time
    const writeLimit = level ? up[int(up.length)] : 5 * (2 + int(17));
    const readLimit = level ? up[int(up.length)] : null;
    const busy = random() < 0.5 ? 'reads' : 'writes';
    const c = { copies, n, writeLimit, readLimit, busy };
    if (!counts(c)) continue;
    const board = {
      times: `${copies.map((t) => t ?? 'down').join(', ')} ms`,
      reads: readLimit === null ? 'no time limit' : `done within ${readLimit} ms`,
    };
    return { id: `quorum-pick-seed-${seed}`, tag, rules: RULES, ask: ASK, ...c, board };
  }
}
