const ASK = 'Set the second at which each retry is sent.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rulesOf = (draws) => (draws ? ['K907', 'K908'] : ['K907']);

export function solve(c) {
  // Multiply before dividing: bases and caps are chosen so that every wait is whole.
  const waits = Array.from({ length: c.retries }, (_, i) => (Math.min(c.cap, c.base * 2 ** i) * (c.draws?.[i] ?? 100)) / 100);
  let now = 0;
  const answer = Object.fromEntries(waits.map((wait, i) => [`r${i + 1}`, (now += wait)]));
  return { answer, waits, rules: rulesOf(c.draws) };
}

export function board(c) {
  return {
    start: 0,
    jitter: c.draws ? 'Full' : 'None',
    strips: c.draws ? [{ label: 'Random draw per retry', items: c.draws.map((d, i) => ({ label: `${d}%`, sub: `retry ${i + 1}` })) }] : [],
  };
}

export function generate(seed, tag = 'backoff-times', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const jitter = level === 1 || random() < 0.5;
  const retries = level === 1 ? 5 : 2 + int(4);
  let base;
  let cap;
  if (jitter) {
    base = 4 * (1 + int(3));
    // At level 1 the cap is at most 8 times the base, so the last two retries reach it.
    const most = Math.min(40, level === 1 ? 8 * base : 40);
    cap = 2 * base + 4 * int((most - 2 * base) / 4 + 1);
  } else {
    base = 1 + int(8);
    cap = Math.min(40, 2 * base + int(5 * base));
  }
  let draws = null;
  if (jitter) {
    draws = Array.from({ length: retries }, () => 25 * (1 + int(4)));
    // Draws that are all 100% would be the same case as no jitter.
    draws[int(retries)] = 25 * (1 + int(3));
  }
  const c = { id: `backoff-times-seed-${seed}`, tag, rules: rulesOf(draws), ask: ASK, base, cap, retries, draws };
  return { ...c, board: board(c) };
}
