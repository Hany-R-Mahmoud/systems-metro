const RULES = ['K1009', 'K1010'];
const ASK = 'Set the error budget and how many more may fail. Flag it if the objective is missed.';
const TARGETS = ['99', '99.5', '99.9', '99.95'];
const START = 2500;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The share that may fail, in hundredths of a percent, so the sums stay whole.
function spare(target) {
  const [whole, part = ''] = target.split('.');
  return 10000 - Number(whole + part.padEnd(2, '0'));
}

export function solve(c) {
  const requests = c.daily ? c.perDay * c.days : c.requests;
  const budget = (requests * spare(c.target)) / 10000;
  return {
    answer: { parts: [{ budget, more: Math.max(0, budget - c.failed) }], flags: { missed: c.failed > budget } },
    rules: RULES,
    requests,
  };
}

export function generate(seed, tag = 'error-budget', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const target = pick(TARGETS);
  const perRequest = 10000 / spare(target); // 100, 200, 1000 or 2000
  const days = level ? pick([7, 14, 28, 30]) : 30;
  // Budgets are multiples of 5, up to 2,000. At level 1 the window also splits into whole days.
  const budgets = Array.from({ length: 381 }, (_, i) => 100 + 5 * i).filter((b) => !level || (b * perRequest) % days === 0);
  const budget = pick(budgets);
  const requests = budget * perRequest;
  let failed;
  if (level) failed = budget + pick([-5, -5, 0, 0, 1, 3, 5]);
  else {
    const side = int(5);
    if (side === 0) failed = budget;
    else failed = side < 3 ? budget - 5 * (1 + int(budget / 5 - 1)) : budget + 1 + int(budget);
  }
  const window = level ? { daily: true, days, perDay: requests / days } : { daily: false, days, requests };
  return { id: `error-budget-seed-${seed}`, tag, rules: RULES, ask: ASK, target, ...window, failed, board: { start: START } };
}
