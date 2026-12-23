const ASK = 'The thief wants every word checked for every account. Set the fewest hashes needed and the time.';
const WORDS = [6000, 12000, 18000, 30000, 60000];
const ACCOUNTS = [1, 2, 5, 10, 20];
const RATES = [10, 20, 50, 100];
const SALTS = ['each', 'one', 'none'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const passes = c.salts === 'each' ? c.accounts : c.salts === 'mixed' ? c.own + 1 : 1;
  const hashes = c.words * passes;
  return { answer: { thousands: hashes / 1000, minutes: hashes / c.rate / 60 }, rules: ['K1106', 'K1107'], hashes };
}

export function board(c) {
  const salts = {
    each: 'one per account',
    one: 'one for all',
    none: 'none',
    mixed: `${c.own} with their own; the other ${c.accounts - c.own} share one`,
  }[c.salts];
  return {
    ...c.board,
    facts: [
      { label: 'Word list', value: `${c.words} guesses` },
      { label: 'Accounts', value: `${c.accounts}` },
      { label: 'Salts', value: salts },
      { label: "Thief's speed", value: `${c.rate} hashes a second` },
      { label: 'Ready-made table', value: 'none' },
    ],
  };
}

export function generate(seed, tag = 'crack-cost', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const words = pick(WORDS);
  // Level 1: some accounts have their own salt and the rest share one.
  const accounts = pick(level === 1 ? ACCOUNTS.slice(2) : ACCOUNTS);
  const salting = level === 1 ? { salts: 'mixed', own: 1 + int(accounts - 2) } : { salts: pick(SALTS) };
  const c = {
    id: `crack-cost-seed-${seed}`, tag, rules: ['K1106', 'K1107'], ask: ASK, words, accounts, ...salting,
    rate: pick(RATES), board: { start: { thousands: 0, minutes: 0 } },
  };
  return { ...c, note: 'The salting, the list and the speed vary.', board: board(c) };
}
