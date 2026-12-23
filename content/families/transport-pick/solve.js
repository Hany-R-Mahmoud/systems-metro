const ASK = 'Sort each message to the transport that gives what it needs and no more.';
// Two pools, so that a name never contradicts whether a lost one can be skipped.
const SKIPPABLE = ['Room sensor', 'Cursor position', 'Weather tick', 'Voice frame', 'Step count', 'Heart rate', 'Typing notice', 'Gas reading'];
const NEEDED = ['Invoice', 'Contract', 'Bank transfer', 'Password change', 'Lab result', 'Doctor note', 'Chess move', 'Door log', 'Poll vote'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = {};
  const used = new Set();
  for (const item of c.items) {
    const many = item.receivers > 1;
    const tcp = !many && item.lost === 'needed';
    answer[item.id] = tcp ? 'tcp' : 'udp';
    used.add(many ? 'K113' : tcp ? 'K111' : 'K112');
  }
  return { answer, rules: [...used].sort() };
}

export function generate(seed, tag = 'transport-pick', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let items;
  // Both bins are used, and at least one message to a single receiver can be skipped.
  // Level 1: eight messages, and one goes to exactly two receivers, the smallest "many".
  do {
    const skips = [...SKIPPABLE];
    const needs = [...NEEDED];
    items = Array.from({ length: level === 1 ? 8 : 6 }, (_, i) => {
      const many = random() < 0.25;
      const lost = many || random() < 0.45 ? 'skip' : 'needed';
      const pool = lost === 'skip' ? skips : needs;
      const name = pool.splice(int(pool.length), 1)[0];
      return { id: `m${i + 1}`, name, lost, receivers: many ? [2, 5, 12, 40, 200][int(5)] : 1 };
    });
  } while (!items.some((x) => x.lost === 'needed') || !items.some((x) => x.lost === 'skip' && x.receivers === 1)
    || (level === 1 && !items.some((x) => x.receivers === 2)));
  return { id: `transport-pick-seed-${seed}`, tag, rules: ['K111', 'K112', 'K113'], ask: ASK, items };
}
