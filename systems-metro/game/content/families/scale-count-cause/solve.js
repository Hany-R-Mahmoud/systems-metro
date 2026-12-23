// Cause step of K10, K1022 and K1024: set a target that leaves enough running machines for a sudden jump.
const BELIEF = 'A high target wastes less, so each machine can be aimed at nearly full.';
const RULES = ['K10', 'K1022', 'K1024'];
// The dial's bottom and step, also in family.json; its top is the case's capacity.
const LOW = 10;
const STEP = 5;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const up = (a, b) => Math.floor((a + b - 1) / b);
const settings = (c) => Array.from({ length: (c.capacity - LOW) / STEP + 1 }, (_, i) => LOW + STEP * i);
const valid = (c, target) => Number.isInteger(target) && target >= LOW && target <= c.capacity && (target - LOW) % STEP === 0;

// Cases keep the jump far past the 10% allowance, so the autoscaler then wants jump / target (K1022).
function outcome(c, target) {
  const running = up(c.load, target);
  const wanted = up(c.jump, target);
  return { running, wanted, survives: running * c.capacity >= c.jump, withinLimit: wanted <= c.max };
}

export function judge(c, answer) {
  if (!valid(c, answer?.target)) return { correct: false };
  const o = outcome(c, answer.target);
  return {
    correct: o.survives && o.withinLimit,
    ...o,
    notes: [
      `${o.running} machines running serve up to ${o.running * c.capacity}; the jump brings ${c.jump}.`,
      `The autoscaler then wants ${o.wanted} machines; at most ${c.max} allowed.`,
    ],
  };
}

export function solve(c) {
  const right = settings(c).filter((target) => judge(c, { target }).correct).map((target) => ({ target }));
  return {
    answer: right[0],
    accepts: right,
    // Nine tenths of what a machine serves, on a step of the dial.
    belief: { text: BELIEF, answer: { target: Math.floor((9 * c.capacity) / (10 * STEP)) * STEP } },
    extremes: [{ target: LOW }, { target: c.capacity }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const target = valid(c, answer?.target) ? answer.target : LOW;
  const o = outcome(c, target);
  return [
    { board: { badges: { users: `${c.load}/s`, app: `${o.running} running`, mon: `target ${target}` } }, note: `${c.load} requests/s: ${o.running} machines running` },
    { board: { badges: { users: `${c.jump}/s` } }, note: `Jump to ${c.jump}: they serve up to ${o.running * c.capacity}` },
    { board: { badges: { mon: `wants ${o.wanted}` } }, note: `Autoscaler wants ${o.wanted}, at most ${c.max} allowed` },
  ];
}

const askOf = (c) => `Set the target: survive the jump while new machines start, within ${c.max} machines.`;

export function generate(seed, tag = 'scale-count-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 200; tries++) {
    const capacity = [50, 100, 200][int(3)];
    const load = capacity * (5 + int(8));
    const jump = (load * (14 + int(7))) / 10;
    const need = up(jump, capacity);
    // The highest step that still leaves `need` machines running, then a limit that reaches a few steps below it.
    const top = Math.floor((load - 1) / ((need - 1) * STEP)) * STEP;
    const max = up(jump, top - STEP * int(hard ? 3 : 8));
    const c = { capacity, load, jump, max };
    const all = settings(c);
    const right = all.filter((target) => judge(c, { target }).correct).length;
    if (!right || right * 3 > all.length || (hard && right > 3)) continue;
    return { id: `scale-count-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(c), ...c };
  }
  throw new Error(`scale-count-cause: no case for seed ${seed}`);
}
