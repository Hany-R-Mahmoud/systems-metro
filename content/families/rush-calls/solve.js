import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { waits: [1, 5, 1], servers: [1, 30, 1], workers: [0, 30, 1] };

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

export function generate(seed, tag = 'rush-calls', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const scenario = {
    model: 'calls',
    ordersPerSecond: pick(loads([100, 150, 200, 250, 300, 400, 500], level)),
    calls: 5,
    ownMs: pick([40, 50, 60, 80]),
    callMs: pick([30, 40, 60, 100, 150, 200]),
    sendMs: pick([5, 10]),
    server: { places: pick([20, 40, 50]), unitCost: pick([60, 80, 100]) },
    worker: { callsPerSecond: pick([100, 200]), unitCost: pick([40, 60, 80]) },
    targets: { replyMs: 0, budget: 0 },
  };

  // First a build: how many calls wait, then just enough servers and workers for it.
  const waits = pick([1, 2, 3, 4, 5]);
  const needs = report({ scenario }, { waits, servers: 0, workers: 0 }).values;
  const good = {
    waits,
    servers: Math.max(1, Math.ceil(Number(needs.inProgress) / scenario.server.places)),
    workers: Math.ceil(Number(needs.queuedPerSecond) / scenario.worker.callsPerSecond),
  };
  // Targets with a little room over that build.
  scenario.targets = {
    replyMs: Math.ceil(Number(needs.replyMs) / 10) * 10 + pick([0, 10, 20]),
    budget:
      Math.ceil((good.servers * scenario.server.unitCost + good.workers * scenario.worker.unitCost) / 10) * 10 +
      pick([0, 10, 20]),
  };

  // Then break it: a side one short, one call moved across, or servers to spare.
  const broken = [
    { ...good, servers: good.servers - 1 },
    { ...good, workers: good.workers - 1 },
    { ...good, waits: waits + 1 },
    { ...good, waits: waits - 1 },
    { ...good, servers: good.servers + 3 },
  ].filter(
    (b) =>
      Object.entries(RANGES).every(([field, [min, max]]) => b[field] >= min && b[field] <= max) &&
      !report({ scenario }, b).pass,
  );

  const made = {
    id: `rush-calls-seed-${seed}`,
    tag,
    rules: ['K1233', 'K1321', 'K1211', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it handles the orders and meets every target.',
    scenario,
    build: pick(broken),
  };
  return level ? harden(made, RANGES) : made;
}
