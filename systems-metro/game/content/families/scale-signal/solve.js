const ASK = 'Tap every signal the autoscaler could steer by.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = c.signals.filter((s) => s.moreMachines * 2 === s.base && s.moreLoad === s.base * 2).map((s) => s.id);
  return { answer, rule: 'K1021' };
}

// Each entry draws [at 2 machines, at 4 with the same load, at 2 with double load].
const perMachine = (value) => (int) => { const v = value(int); return [v, v / 2, v * 2]; };
const total = (value) => (int) => { const v = value(int); return [v, v, v * 2]; };
const POOL = {
  cpu: ['CPU each', '%', perMachine((int) => 2 * (5 + int(21)))],
  req: ['Requests each', '', perMachine((int) => 10 * (10 + 2 * int(31)))],
  queued: ['Queued each', '', perMachine((int) => 2 * (10 + int(41)))],
  sent: ['MB sent each', '', perMachine((int) => 2 * (5 + int(41)))],
  links: ['Links each', '', perMachine((int) => 20 * (5 + int(36)))],
  writes: ['Writes each', '', perMachine((int) => 2 * (10 + int(41)))],
  'all-req': ['All requests', '', total((int) => 100 * (4 + int(16)))],
  queue: ['Whole queue', '', total((int) => 10 * (6 + int(30)))],
  errors: ['All errors', '', total((int) => 6 + int(40))],
  wait: ['Wait time, ms', '', (int) => { const v = 10 * (12 + int(19)); return [v, v - 10 * (3 + int(3)), v * 3 + 10 * int(10)]; }],
  memory: ['Memory used', '%', (int) => { const v = 55 + int(25); return [v, v - int(4), v + 1 + int(4)]; }],
  disk: ['Disk used', '%', (int) => { const v = 25 + int(50); return [v, v, v + 1]; }],
  share: ['Traffic share', '%', () => [50, 25, 50]],
  hits: ['Hit rate', '%', (int) => { const v = 80 + int(15); return [v, v - 1 - int(2), v + 1]; }],
};
const USABLE = ['cpu', 'req', 'queued', 'sent', 'links', 'writes'];

export function generate(seed, tag = 'scale-signal', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const size = 5 + int(3);
  // Level 1 always has a group total and the traffic share among the traps.
  const forced = level === 1 ? [int(2) ? 'all-req' : 'queue', 'share'] : [];
  const good = level === 1 ? 2 + int(2) : 1 + int(Math.min(4, size - 2));
  const others = Object.keys(POOL).filter((id) => !USABLE.includes(id) && !forced.includes(id));
  const ids = shuffle([
    ...shuffle([...USABLE]).slice(0, good),
    ...forced,
    ...shuffle(others).slice(0, size - good - forced.length),
  ]);
  const drawn = ids.map((id) => [id, ...POOL[id], POOL[id][2](int)]);
  const signals = drawn.map(([id, name, , , [base, moreMachines, moreLoad]]) => ({ id, name, base, moreMachines, moreLoad }));
  const strip = (label, k) => ({ label, items: drawn.map(([, name, unit, , values]) => ({ label: `${values[k]}${unit}`, sub: name })) });
  return {
    id: `scale-signal-seed-${seed}`, tag, rules: ['K1021'], ask: ASK, signals,
    board: {
      items: drawn.map(([id, name, unit, , values]) => ({ id, label: `${name}: ${values[0]}${unit}` })),
      strips: [strip('4 machines, same load', 1), strip('2 machines, double load', 2)],
    },
  };
}
