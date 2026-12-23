const ASK = 'Send each request to the model that handles it.';
const WRITES = ['Cancel booking', 'Check out cart', 'Take next ticket', 'Mark all as read', 'Check in a guest',
  'Hold a seat', 'Use a voucher', 'Rename playlist', 'Pay the invoice', 'Vote on a post', 'Draw next number',
  'Leave a review'];
const READS = ['Show my bookings', 'Count free seats', 'Check the price', 'Preview the total', 'Search the menu',
  'Download receipt', 'List open orders', 'See order status', 'Read the reviews', 'View the voucher',
  'Find a playlist', 'Show queue length'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Items listed grouped or alternating by answer give the answer away.
const lined = (bins) => {
  const k = new Set(bins).size;
  return k > 1 && k < bins.length
    && (bins.every((b, i) => b === bins[i % k]) || bins.filter((b, i) => b !== bins[i - 1]).length === k);
};

export function solve(c) {
  const answer = Object.fromEntries(c.items.map((i) => [i.id, WRITES.includes(i.label) ? 'write' : 'read']));
  return { answer, rules: ['K1220', 'K1221'] };
}

export function generate(seed, tag = 'cqrs-route', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffled = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const size = level === 1 ? 7 : 5 + int(3);
  const fixed = level === 1 ? ['Take next ticket', 'Check the price'] : [];
  const writes = shuffled(WRITES.filter((x) => !fixed.includes(x)));
  const reads = shuffled(READS.filter((x) => !fixed.includes(x)));
  // At least two of each kind, the rest from either.
  const nWrites = 2 + int(size - 3);
  const have = (list) => fixed.filter((x) => list.includes(x)).length;
  const chosen = [...fixed, ...writes.slice(0, nWrites - have(WRITES)),
    ...reads.slice(0, size - nWrites - have(READS))];
  let labels;
  do labels = shuffled(chosen); while (lined(labels.map((x) => WRITES.includes(x))));
  return {
    id: `cqrs-route-seed-${seed}`, tag, rules: ['K1220', 'K1221'], ask: ASK,
    items: labels.map((label) => ({ id: label.toLowerCase().replaceAll(' ', '-'), label })),
    note: 'A mix of requests of both kinds.',
  };
}
