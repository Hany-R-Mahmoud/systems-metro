// Cause step of K1022 and K1024: set a target that leaves enough running machines for a sudden jump.
const BELIEF = 'A high target wastes less, so each machine can be aimed at nearly full.';
const RULES = ['K1022', 'K1024'];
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
  const jump = `${o.running} machines running serve up to ${o.running * c.capacity} requests/s; the jump is ${c.jump} requests/s.`;
  const limit = `Once the jump is in, the autoscaler asks for ${o.wanted} machines; ${c.max} at most.`;
  // The ruling ends on the last note, so that one says why the answer failed, or that both goals are met.
  const notes = !o.withinLimit ? [jump, limit] : !o.survives ? [limit, jump]
    : [jump, `The autoscaler asks for ${o.wanted} machines, ${c.max} at most: both goals met.`];
  return { correct: o.survives && o.withinLimit, ...o, notes };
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
  const served = o.running * c.capacity;
  // A new badges map replaces the old one, so every frame names all three.
  const show = (users, mon) => ({ badges: { users: `${users}/s`, app: `${o.running} running`, mon } });
  const aimed = `target ${target}/s`;
  const wants = `wants ${o.wanted}`;
  const end = o.survives && o.withinLimit ? `Both met: jump carried, ${o.wanted} machines of ${c.max}`
    : !o.survives && !o.withinLimit ? `Wrong: jump not carried, ${o.wanted} machines over ${c.max}`
      : !o.survives ? `Wrong: ${served} requests/s served, jump is ${c.jump} requests/s`
        : `Wrong: ${o.wanted} machines asked for, ${c.max} at most`;
  return [
    { board: show(c.load, aimed), note: `${c.load} requests/s: ${o.running} machines running` },
    { board: show(c.jump, aimed), note: `${o.running} machines serve ${served} requests/s, jump ${c.jump} requests/s` },
    { board: show(c.jump, wants), note: `Jump is in: the autoscaler asks for ${o.wanted} machines` },
    { board: show(c.jump, wants), note: end },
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
