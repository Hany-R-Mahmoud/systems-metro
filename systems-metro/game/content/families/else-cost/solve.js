const ASK = 'No fault now. Set the time to OK, and say if a copy may not show the change yet.';
const RULES = ['K621', 'K625'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const sorted = [...c.rtts].sort((a, b) => a - b);
  // the leader is one of the majority, so floor(copies / 2) followers are needed
  const needed = { none: 0, majority: Math.floor((sorted.length + 1) / 2), all: sorted.length }[c.wait];
  const ms = c.leaderSave + (needed ? sorted[needed - 1] : 0);
  return { answer: { parts: [{ ms }], flags: { stale: needed < sorted.length } }, rules: RULES };
}

export function generate(seed, tag = 'else-cost', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const leaderSave = 5 * (1 + int(8));
  const wait = level ? ['majority', 'all'][int(2)] : ['none', 'majority', 'all'][int(3)];
  const followers = level && wait === 'majority' ? 3 : 3 + int(2);
  let rtts = [];
  if (level) {
    // two other round trips sit within 10 ms of the one that decides
    const decides = 5 * (10 + int(41));
    const near = () => 5 * (1 + int(2));
    rtts = wait === 'majority' ? [decides - near(), decides, decides + near()] : [decides, decides - 5, decides - 10];
    while (rtts.length < followers) rtts.push(decides - 15 - 5 * int(5));
  } else {
    while (rtts.length < followers) {
      const rtt = 5 * (2 + int(59));
      if (!rtts.includes(rtt)) rtts.push(rtt);
    }
  }
  for (let i = rtts.length - 1; i > 0; i -= 1) {
    const j = int(i + 1);
    [rtts[i], rtts[j]] = [rtts[j], rtts[i]];
  }
  const board = { followers, rtts: `${rtts.join(', ')} ms` };
  return { id: `else-cost-seed-${seed}`, tag, rules: RULES, ask: ASK, leaderSave, rtts, wait, board };
}
