import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { workers: [1, 40, 1], recordNodes: [0, 20, 1] };

export function accepts(c) {
  const found = findPass(c, RANGES);
  return found ? [found] : [];
}

// mulberry32: a small seeded generator, so a seed always gives the same case.
function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generate(seed, tag = 'rush-notify', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  // Half the seeds forbid repeats, so checking is the answer; the rest allow them and cannot afford it.
  const checked = random() < 0.5;
  const scenario = {
    model: 'notify',
    eventsPerSecond: pick(loads([20, 30, 40, 50], level)),
    receivers: pick([100, 150, 200]),
    repeatShare: checked ? pick(['0.05', '0.1', '0.2']) : pick(['0.01', '0.02']),
    sendMs: pick([40, 50, 60]),
    checkMs: pick([2, 4, 5]),
    worker: { slots: pick([20, 40, 50]), unitCost: pick([30, 40, 50]) },
    record: { capacityRps: pick([1000, 2000, 4000]), unitCost: pick([80, 100, 120]) },
    targets: { repeatsPerSecond: 0, budget: 0 },
  };
  const at = (build) => report({ scenario }, build);

  // First a build that passes, then targets just loose enough for it.
  const { values } = at({ workers: 1, recordNodes: 1 });
  const attempts = Number(values.attemptsPerSecond);
  const recordNeeded = Math.ceil(attempts / scenario.record.capacityRps);
  const work = Number(at({ workers: 1, recordNodes: checked ? 1 : 0 }).values.workMs);
  const workersNeeded = Math.ceil(work / (scenario.worker.slots * 1000));
  const good = { workers: workersNeeded + pick([0, 1]), recordNodes: checked ? recordNeeded + pick([0, 1]) : 0 };
  const got = at(good).values;
  scenario.targets = {
    repeatsPerSecond: checked ? pick([0, 0, 10, 20]) : Math.ceil(Number(got.repeatsPerSecond)) + pick([0, 10, 20]),
    budget: Math.ceil(Number(got.cost) / 10) * 10 + pick([0, 10, 20]),
  };

  // Then break it: no check or a needless one, too few of a part, or too many.
  const build = checked
    ? pick([
        { ...good, recordNodes: 0 },
        { ...good, workers: workersNeeded - 1 },
        { ...good, recordNodes: recordNeeded - 1 },
        { ...good, recordNodes: good.recordNodes + 3 },
      ])
    : pick([
        { ...good, recordNodes: recordNeeded },
        { ...good, workers: workersNeeded - 1 },
        { ...good, workers: good.workers + 5 },
      ]);

  const made = {
    id: `rush-notify-seed-${seed}`,
    tag,
    rules: ['K1321', 'K1310', 'K1134', 'K1313', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it sends every notice and meets every target.',
    scenario,
    build: { ...build, workers: Math.max(1, build.workers) },
  };
  return level ? harden(made, RANGES) : made;
}
