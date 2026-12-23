const ASK = 'Tap every delivery whose work actually gets done.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function run(c, renews) {
  const recorded = new Map();
  const answer = [];
  const skipped = [];
  for (const d of c.deliveries) {
    const skip = recorded.has(d.msg) && d.at - recorded.get(d.msg) < c.keep;
    (skip ? skipped : answer).push(d.id);
    if (!skip || renews) recorded.set(d.msg, d.at);
  }
  return { answer, skipped };
}

export function solve(c) {
  return { ...run(c, false), rules: ['K708', 'K709'] };
}

export function generate(seed, tag = 'dedup-window', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const keep = level === 1 ? 4 + int(3) : 5 + int(11);
  let deliveries;
  let ok;
  do {
    const letters = ['A', 'B', 'C'].slice(0, 2 + int(2));
    let at = 0;
    deliveries = Array.from({ length: 5 + int(4) }, (_, i) => {
      if (i > 0) at += 1 + int(keep);
      return { id: `d${i + 1}`, msg: letters[int(letters.length)], at };
    });
    const s = run({ keep, deliveries }, false);
    const msg = (id) => deliveries.find((d) => d.id === id).msg;
    const rerun = new Set(s.answer.map(msg)).size < s.answer.length;
    // A gap of exactly `keep` would leave it open whether the record has expired.
    const exact = deliveries.some((d) => {
      const last = deliveries.findLast((p) => p.msg === d.msg && p.at < d.at && s.answer.includes(p.id));
      return last && d.at - last.at === keep;
    });
    ok = !exact && rerun && s.skipped.length > 0
      && (level !== 1 || run({ keep, deliveries }, true).answer.join() !== s.answer.join());
  } while (!ok);
  return { id: `dedup-window-seed-${seed}`, tag, rules: ['K708', 'K709'], ask: ASK, keep, deliveries };
}
