import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { workers: [1, 50, 1], queueBlocks: [0, 20, 1] };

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

export function generate(seed, tag = 'rush-burst', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const normalRps = pick(loads([100, 200, 300, 400], level));
  const scenario = {
    model: 'burst',
    normalRps,
    burstRps: normalRps * pick([4, 5, 6, 8]),
    burstSeconds: pick([30, 60, 90, 120]),
    worker: { rps: pick([25, 40, 50]), unitCost: pick([10, 20, 30]) },
    queue: { blockSize: 0, unitCost: pick([5, 10, 20]) },
    targets: { drainSeconds: 0, budget: 0 },
  };

  // First a build that passes, then targets just loose enough for it.
  const workers = Math.ceil((normalRps * pick([1.5, 2, 2.5])) / scenario.worker.rps);
  const workRps = workers * scenario.worker.rps;
  const backlog = (scenario.burstRps - workRps) * scenario.burstSeconds;
  scenario.queue.blockSize = pick([2000, 5000, 10000, 20000].filter((size) => Math.ceil(backlog / size) <= 16));
  const need = Math.ceil(backlog / scenario.queue.blockSize);
  const good = { workers, queueBlocks: need + pick([0, 1]) };
  const got = report({ scenario }, good).values;
  scenario.targets = {
    drainSeconds: Math.ceil(Number(got.drainSeconds) / 10) * 10 + pick([0, 10]),
    budget: Math.ceil(Number(got.cost) / 10) * 10 + pick([0, 10, 20]),
  };

  // Then break it: too little queue, too few workers, or too many to pay for.
  const broken = [
    { ...good, queueBlocks: need - 1 },
    { ...good, workers: Math.max(1, workers - pick([1, 2, 3])) },
    { ...good, workers: Math.min(50, workers + pick([4, 6])) },
  ].filter((build) => !report({ scenario }, build).pass);

  const made = {
    id: `rush-burst-seed-${seed}`,
    tag,
    rules: ['K1321', 'K1306', 'K1307', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it takes the burst and meets every target.',
    scenario,
    build: pick(broken),
  };
  return level ? harden(made, RANGES) : made;
}
