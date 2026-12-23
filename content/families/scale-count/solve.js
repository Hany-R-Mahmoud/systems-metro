const ASK = 'Set how many machines the autoscaler asks for now.';
const TARGETS = { CPU: [40, 50, 60], 'Requests each': [50, 100, 200] };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Whole-number ceiling; within a tenth of the target (inclusive) nothing changes.
const proposal = (machines, { now, target }) => (
  10 * Math.abs(now - target) <= target ? machines : Math.floor((machines * now + target - 1) / target)
);

export function solve(c) {
  const proposals = c.signals.map((s) => proposal(c.machines, s));
  const wanted = Math.min(c.max, Math.max(c.min, ...proposals));
  return { answer: { wanted }, proposals, rules: ['K1022', 'K1023', 'K1029'] };
}

function board(c) {
  const facts = [['Machines now', `${c.machines}`]];
  for (const s of c.signals) {
    facts.push([s.name, s.name === 'CPU' ? `${s.now}%, target ${s.target}%` : `${s.now}, target ${s.target}`]);
  }
  facts.push(['Allowed', `${c.min} to ${c.max}`]);
  return { start: 1, facts: facts.map(([label, value]) => ({ label, value })) };
}

export function generate(seed, tag = 'scale-count', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  // A reading of `tenths` tenths of its target; a CPU reading never passes 100%.
  const signal = (name, low, high) => {
    const target = pick(TARGETS[name]);
    const top = name === 'CPU' ? Math.min(high, Math.floor(1000 / target)) : high;
    return { name, now: (target * (low + int(top - low + 1))) / 10, target };
  };
  const names = int(2) ? ['CPU', 'Requests each'] : ['Requests each', 'CPU'];
  let machines;
  let signals;
  let min = 2;
  let max;
  if (level === 1) {
    machines = 4 + int(7);
    const kind = int(4);
    // 0 and 1: the maximum cuts. 2: the higher reading sits on the edge. 3: the lower one does.
    const up = kind === 2 ? signal(names[0], 11, 11) : signal(names[0], 14, 20);
    const edge = kind === 3 || (kind < 2 && int(2) === 0);
    const down = edge ? signal(names[1], 9, 9) : signal(names[1], 3, 7);
    const top = proposal(machines, up);
    max = kind < 2 ? machines + int(top - machines) : Math.max(top, Math.ceil((11 * machines) / 10)) + 2 + int(6);
    signals = int(2) ? [up, down] : [down, up];
  } else {
    machines = 3 + int(10);
    signals = names.slice(0, 1 + int(2)).map((name) => signal(name, 3, 18));
    min = 2 + int(2);
    max = pick([machines + 2, machines + 4, 20, 30]);
  }
  const c = { id: `scale-count-seed-${seed}`, tag, rules: ['K1022', 'K1023', 'K1029'], ask: ASK, machines, signals, min, max };
  return { ...c, board: board(c) };
}
