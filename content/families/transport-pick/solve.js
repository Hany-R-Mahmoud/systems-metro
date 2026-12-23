const ASK = 'Sort each message to the transport that gives what it needs and no more.';
const NAMES = ['Invoice', 'Room sensor', 'Lobby alert', 'Emoji reaction', 'Fire reading', 'Contract',
  'Chess move', 'Cursor position', 'Bank transfer', 'Weather tick', 'Game score', 'Door log',
  'Typing notice', 'Lab result', 'Stock price', 'Doctor note', 'Step count', 'Voice frame',
  'Gas alarm', 'Password change', 'Map pin', 'Poll vote', 'Heart rate', 'Menu update'];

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

export function generate(seed, tag = 'transport-pick') {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let items;
  // Both bins are used, and at least one message to a single receiver can be skipped.
  do {
    const pool = [...NAMES];
    items = Array.from({ length: 6 }, (_, i) => {
      const name = pool.splice(int(pool.length), 1)[0];
      const many = random() < 0.25;
      const lost = many || random() < 0.45 ? 'skip' : 'needed';
      return { id: `m${i + 1}`, name, lost, receivers: many ? [2, 5, 12, 40, 200][int(5)] : 1 };
    });
  } while (!items.some((x) => x.lost === 'needed') || !items.some((x) => x.lost === 'skip' && x.receivers === 1));
  return { id: `transport-pick-seed-${seed}`, tag, rules: ['K111', 'K112', 'K113'], ask: ASK, items };
}
