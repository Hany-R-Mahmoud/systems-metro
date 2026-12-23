const ASK = 'Estimate the peak requests, the peak reply bandwidth and the storage.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const UNITS = ['Units', 'day 86,400 s · 1 KB = 1,000 B · byte = 8 bits'];
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

// Users are always 43,200 x m, so the average rate is m x requests / 2. All arithmetic stays in whole numbers.
function estimate(c) {
  const users = c.users ?? (c.accounts * c.activePct) / 100;
  const peakRate = ((users * c.requests) / 86400) * c.peak;
  const mbps = (peakRate * c.replyKB * 8) / 1000;
  const storageGB = (users * c.writeKB * c.days * c.copies) / 1000000;
  return { users, peakRate, mbps, storageGB };
}

// Every input set whose three results are round numbers.
function pools(ms, writes, days, copies, fits) {
  const rates = new Map();
  const stores = [];
  for (const m of ms) {
    const list = [];
    for (const requests of [5, 10, 20, 30, 40, 50, 60, 100]) {
      for (const peak of [2, 3, 4, 5]) {
        for (const replyKB of [2, 5, 10, 20, 50, 100, 200]) {
          const rate = (m * requests * peak) / 2;
          if (rate % 10 === 0 && rate <= 5000 && (rate * replyKB) % 1000 === 0 && rate * replyKB <= 500000) {
            list.push({ requests, peak, replyKB });
          }
        }
      }
    }
    if (!list.length) continue;
    rates.set(m, list);
    for (const writeKB of writes) {
      for (const d of days) {
        for (const n of copies) {
          const size = 43200 * m * writeKB * d * n;
          if (size % 1000000 === 0 && fits(size / 1000000)) stores.push({ m, writeKB, days: d, copies: n });
        }
      }
    }
  }
  return { rates, stores };
}

const SMALL = pools(range(2, 20), [1, 2, 5, 10, 20], [50, 100, 200, 250, 300, 400, 500], [2, 3], (gb) => gb <= 5000);

function draw({ rates, stores }, int) {
  const { m, ...store } = stores[int(stores.length)];
  const list = rates.get(m);
  return { users: 43200 * m, ...list[int(list.length)], ...store };
}

// Level 1: bigger stores, three copies, and a total that is a whole tenth of a terabyte.
const LARGE = pools(range(2, 50), [5, 10, 25, 50, 100, 125, 250], [50, 100, 125, 200, 250, 400, 500], [3],
  (gb) => gb % 100 === 0 && gb <= 99900);

export function solve(c) {
  const { peakRate, mbps, storageGB } = estimate(c);
  const storage = c.accounts ? `${Math.floor(storageGB / 1000)}.${(storageGB % 1000) / 100}` : storageGB;
  return { answer: { peakRate, mbps, storage }, rules: ['K1025', 'K1026', 'K1027', 'K1028'] };
}

function board(c) {
  const scaled = c.accounts !== undefined;
  const who = scaled ? `${c.activePct}% of ${commas(c.accounts)} accounts` : `${commas(c.users)} users`;
  const facts = [
    ['Each day', `${who}, ${c.requests} requests each`],
    ['Peak', `${c.peak} × the average`],
    ['Each reply', `${c.replyKB} KB`],
    ['Stored', `${c.writeKB} KB per ${scaled ? 'active user' : 'user'} a day`],
    ['Kept', `${c.days} days, ${c.copies} copies`],
    UNITS,
  ];
  const storage = scaled
    ? { id: 'storage', label: 'Storage', min: 0, max: 100, decimals: 1, start: '0.0', unit: 'TB' }
    : { id: 'storage', label: 'Storage', min: 0, max: 5000, start: 0, unit: 'GB' };
  return {
    facts: facts.map(([label, value]) => ({ label, value })),
    dials: [
      { id: 'peakRate', label: 'Peak requests', min: 0, max: 5000, step: 10, start: 0, unit: 'req/s' },
      { id: 'mbps', label: 'Peak replies', min: 0, max: 4000, step: 8, start: 0, unit: 'Mbps' },
      storage,
    ],
  };
}

export function generate(seed, tag = 'load-estimate', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let values = draw(level === 1 ? LARGE : SMALL, int);
  if (level === 1) {
    const { users, ...rest } = values;
    const shares = [20, 25, 40, 50, 60, 75, 80].filter((p) => users % p === 0);
    const activePct = shares[int(shares.length)];
    values = { accounts: (users * 100) / activePct, activePct, ...rest };
  }
  const c = { id: `load-estimate-seed-${seed}`, tag, rules: ['K1025', 'K1026', 'K1027', 'K1028'], ask: ASK, ...values };
  return { ...c, board: board(c) };
}
