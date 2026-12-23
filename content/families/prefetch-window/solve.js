const ASK = 'Tap the messages the receiver now holds unconfirmed.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Held message numbers, oldest first. They are always rising, so new ones go on the end.
function run(limit, total, confirms) {
  let held = [];
  let next = 1;
  const refill = () => { while (held.length < limit && next <= total) held.push(next++); };
  refill();
  for (const { id, all } of confirms) {
    const tag = Number(id.slice(1));
    held = held.filter((m) => (all ? m > tag : m !== tag));
    refill();
  }
  return { held, waiting: total - next + 1 };
}

export function solve(c) {
  return { answer: run(c.limit, c.total, c.confirms).held.map((m) => `M${m}`), rules: ['K718', 'K719'] };
}

export function generate(seed, tag = 'prefetch-window', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  for (;;) {
    const limit = int(2, 5);
    const total = int(Math.max(6, limit + 1), 10);
    const confirms = [];
    let wide = false; // an "and earlier" that frees two or more
    const count = level ? int(2, 3) : int(1, 3);
    while (confirms.length < count) {
      const { held } = run(limit, total, confirms);
      if (!held.length) break;
      const at = int(0, held.length - 1);
      const all = random() < 0.5;
      wide ||= all && at > 0;
      confirms.push({ id: `M${held[at]}`, all });
    }
    const end = run(limit, total, confirms);
    if (!end.held.length || (level && (!wide || end.waiting))) continue;
    return { id: `prefetch-window-seed-${seed}`, tag, rules: ['K718', 'K719'], ask: ASK, limit, total, confirms };
  }
}
