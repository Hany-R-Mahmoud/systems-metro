const ASK = 'If the alert fires, tap the first check where it does. If it never does, tap nothing.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  let run = 0;
  for (let i = 0; i < c.readings.length; i++) {
    run = c.readings[i] > c.limit ? run + 1 : 0;
    if (run > c.wait) return { answer: [`m${i + 1}`], rule: 'K1016' };
  }
  return { answer: [], rule: 'K1016' };
}

const board = (readings) => ({
  items: readings.map((r, i) => ({ id: `m${i + 1}`, label: `9:${String(i + 1).padStart(2, '0')} · ${r}%` })),
});

export function generate(seed, tag = 'alert-timer', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const limit = 2 + int(9);
  const bad = () => limit + 1 + int(9);
  const good = () => (level !== 1 && int(4) === 0 ? limit : int(limit));
  const times = (n, make) => Array.from({ length: n }, make);
  let wait;
  let readings;
  if (level === 1) {
    // A run one check too short, then one reading equal to the limit, inside what looks like one long run.
    wait = 4;
    const lead = times(int(3), good);
    const start = [...lead, ...times(4, bad), limit];
    if (int(4) === 0) {
      const rest = [...start, ...times(4, bad)];
      readings = [...rest, ...times(Math.max(1, 10 - rest.length) + int(12 - Math.max(rest.length + 1, 10) + 1), good)];
    } else {
      const fired = [...start, ...times(5, bad)];
      readings = [...fired, ...times(int(12 - fired.length + 1), () => (int(2) ? bad() : good()))];
    }
  } else {
    wait = 2 + int(3);
    const n = 8 + int(5);
    // Runs no longer than the wait, each closed by one good check, so none of them fires.
    const short = (length, full) => {
      const out = [];
      for (let block = 0; out.length < length; block++) out.push(...times(block === full ? wait : 1 + int(wait), bad), good());
      return out.slice(0, length);
    };
    if (int(6) === 0) {
      readings = short(n, int(2));
    } else {
      const before = int(n - wait);
      const prefix = short(before, -1);
      if (before) prefix[before - 1] = good();
      readings = [...prefix, ...times(wait + 1, bad), ...times(n - before - wait - 1, () => (int(2) ? bad() : good()))];
    }
  }
  return { id: `alert-timer-seed-${seed}`, tag, rules: ['K1016'], ask: ASK, limit, wait, readings, board: board(readings) };
}
