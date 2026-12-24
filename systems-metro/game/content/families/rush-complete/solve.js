import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { shards: [1, 20, 1], copies: [1, 6, 1], cache: [false, true] };

export function accepts(c) {
  const found = findPass(c, RANGES);
  return found ? [found] : [];
}

const AVAILABILITY_TARGETS = ['0.99', '0.995', '0.999', '0.9995', '0.9999', '0.99999', '0.999999'];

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

export function generate(seed, tag = 'rush-complete', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const scenario = {
    model: 'complete',
    searchesPerSecond: pick(loads([500, 600, 800, 1000, 1200, 1500], level)),
    keystrokes: pick([4, 5, 6, 8]),
    indexGB: pick([100, 150, 200, 300, 400]),
    appMs: pick([5, 10, 15]),
    node: {
      memoryGB: pick([32, 64, 128]),
      capacityRps: pick([400, 500, 600, 800, 1000]),
      latencyMs: pick([20, 30, 40]),
      availability: pick(['0.98', '0.99', '0.995']),
      unitCost: pick([80, 100, 120, 150]),
    },
    cache: { hitRatio: pick(['0.5', '0.6', '0.7', '0.8']), latencyMs: pick([1, 2, 3]), unitCost: pick([200, 300, 400]) },
    targets: { answerMs: 0, availability: '0', budget: 0 },
  };
  const at = (build) => report({ scenario }, build);
  const memoryShards = Math.ceil(scenario.indexGB / scenario.node.memoryGB);
  const copies = pick([2, 2, 3]);
  // Just enough shards to hold the index and, with these copies, to carry the load.
  const sized = (cache) => {
    const rps = Number(at({ shards: 1, copies: 1, cache }).values.indexRps);
    return { shards: Math.max(memoryShards, Math.ceil(rps / (scenario.node.capacityRps * copies))), copies, cache };
  };

  // First a build that passes, then targets just loose enough for it.
  const cacheIsTheAnswer = random() < 0.5;
  const good = sized(cacheIsTheAnswer);
  if (!cacheIsTheAnswer) {
    // Price the cache above the nodes it would save, so it never pays for itself here.
    const saved = (good.shards - sized(true).shards) * copies * scenario.node.unitCost;
    scenario.cache.unitCost = saved + pick([100, 200, 300]);
  }
  const got = at(good);
  const uptime = got.checks.find((one) => one.id === 'availability').actual;
  scenario.targets = {
    answerMs: cacheIsTheAnswer
      ? Math.ceil(Number(got.values.answerMs)) + pick([0, 1, 2])
      : scenario.appMs + scenario.node.latencyMs + pick([0, 5, 10]),
    // Compared as text: both are plain "0.…" decimals. `uptime` is rounded down, so it never overstates.
    availability: AVAILABILITY_TARGETS.findLast((target) => target <= uptime),
    budget: Math.ceil(Number(got.values.cost) / 10) * 10 + pick([0, 20, 50]),
  };

  // Then break it: the wrong toggle, one copy too few or too many, or too few shards for the memory.
  const breaks = [
    { ...good, cache: !good.cache },
    { ...good, copies: copies - 1 },
    ...(memoryShards > 1 ? [{ ...good, shards: memoryShards - 1 }] : []),
  ];
  if (cacheIsTheAnswer) breaks.push({ ...good, copies: copies + 2 });

  const made = {
    id: `rush-complete-seed-${seed}`,
    tag,
    rules: ['K1312', 'K1317', 'K1320', 'K1322', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it carries the load and meets every target.',
    scenario,
    build: pick(breaks),
  };
  return level ? harden(made, RANGES) : made;
}
