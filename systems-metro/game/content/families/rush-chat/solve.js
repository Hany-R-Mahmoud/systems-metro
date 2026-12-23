import { findPass, harden, loads } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { gateways: [1, 8, 1], partitions: [1, 20, 1], workers: [1, 18, 1], storeNodes: [1, 10, 1] };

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

export function generate(seed, tag = 'rush-chat', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const scenario = {
    model: 'chat',
    connections: pick(loads([200000, 250000, 300000], level)),
    messagesPerSecond: pick(loads([8000, 10000, 12000], level)),
    gateway: { connections: pick([50000, 100000]), unitCost: pick([100, 120, 150]) },
    partition: { unitCost: pick([10, 20, 30]) },
    worker: { messagesPerSecond: pick([1000, 2000]), unitCost: pick([30, 40, 50]) },
    offlineShare: pick(['0.1', '0.2']),
    keepSeconds: pick([3600, 7200]),
    store: { messages: pick([2000000, 2500000]), unitCost: pick([60, 80, 100]) },
    targets: { budget: 0 },
  };
  const held = scenario.messagesPerSecond * Number(scenario.offlineShare) * scenario.keepSeconds;
  const need = {
    gateways: Math.ceil(scenario.connections / scenario.gateway.connections),
    workers: Math.ceil(scenario.messagesPerSecond / scenario.worker.messagesPerSecond),
    storeNodes: Math.ceil(held / scenario.store.messages),
  };

  // First a build that passes, then a budget just loose enough for it.
  const good = {
    gateways: need.gateways + pick([0, 1]),
    partitions: 0,
    workers: need.workers + pick([0, 1]),
    storeNodes: need.storeNodes + pick([0, 1]),
  };
  good.partitions = good.workers + pick([0, 1, 2]);
  const cost =
    good.gateways * scenario.gateway.unitCost +
    good.partitions * scenario.partition.unitCost +
    good.workers * scenario.worker.unitCost +
    good.storeNodes * scenario.store.unitCost;
  scenario.targets.budget = Math.ceil(cost / 10) * 10 + pick([0, 10, 20]);

  // Then break it: too few of one part, more workers than partitions (the extra ones idle), or too many partitions.
  const build = pick([
    { ...good, gateways: need.gateways - 1 },
    { ...good, workers: need.workers - 1 },
    { ...good, partitions: need.workers - pick([1, 2]) },
    { ...good, storeNodes: need.storeNodes - 1 },
    { ...good, partitions: good.partitions + 5 },
  ]);

  const made = {
    id: `rush-chat-seed-${seed}`,
    tag,
    rules: ['K1311', 'K1312', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it carries the load, keeps order and fits the budget.',
    scenario,
    build: Object.fromEntries(Object.entries(build).map(([part, count]) => [part, Math.max(1, count)])),
  };
  return level ? harden(made, RANGES) : made;
}
