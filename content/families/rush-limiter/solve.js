import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { servers: [1, 30, 1], storeNodes: [1, 20, 1], batch: [1, 30, 1] };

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

export function generate(seed, tag = 'rush-limiter', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const scenario = {
    model: 'limiter',
    requestsPerSecond: pick(loads([6000, 10000, 12000, 20000, 30000], level)),
    limiter: { capacityRps: pick([2000, 4000, 5000]), latencyMs: pick([1, 2]), unitCost: pick([40, 50, 60]) },
    store: { capacityRps: pick([2000, 4000, 5000]), latencyMs: pick([4, 6, 8]), unitCost: pick([80, 100, 150]) },
    targets: { addedMs: 0, overshoot: 0, budget: 0 },
  };

  // Either the limit is exact (report every request) or a little slip buys a faster, cheaper check.
  const strict = random() < 0.4;
  const batch = strict ? 1 : pick([3, 4, 5, 8, 10]);
  const good = {
    servers: Math.ceil(scenario.requestsPerSecond / scenario.limiter.capacityRps) + pick([0, 1]),
    storeNodes: Math.ceil(scenario.requestsPerSecond / batch / scenario.store.capacityRps) + pick([0, 1]),
    batch,
  };
  const got = report({ scenario }, good).values;
  scenario.targets = {
    addedMs: Math.ceil(Number(got.addedMs)) + pick([0, 1]),
    overshoot: strict ? 0 : Number(got.overshoot) + pick([0, 2, 5, 10]),
    budget: Math.ceil(Number(got.cost) / 10) * 10 + pick([0, 10, 20]),
  };

  // Then break it: a tier one node short, a batch of the wrong size, or too many servers to pay for.
  const broken = [
    { ...good, servers: good.servers - 1 },
    { ...good, storeNodes: Math.max(1, good.storeNodes - 1) },
    { ...good, batch: strict ? pick([5, 10]) : 1 },
    { ...good, batch: Math.min(30, batch * 4) },
    { ...good, servers: good.servers + 4 },
  ].filter((build) => !report({ scenario }, build).pass);

  const made = {
    id: `rush-limiter-seed-${seed}`,
    tag,
    rules: ['K1321', 'K1309', 'K1324', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it enforces the limit and meets every target.',
    scenario,
    build: pick(broken),
  };
  return level ? harden(made, RANGES) : made;
}
