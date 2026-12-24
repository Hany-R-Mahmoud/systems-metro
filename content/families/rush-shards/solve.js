import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { shards: [1, 20, 1], hotParts: [1, 12, 1] };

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

// The first build with the fewest shards whose busiest shard keeps up, or null.
function smallest(scenario) {
  for (let shards = 1; shards <= 20; shards++) {
    for (let hotParts = 1; hotParts <= 12; hotParts++) {
      const { checks } = report({ scenario }, { shards, hotParts });
      if (checks.find((one) => one.id === 'shardLoad').ok) return { shards, hotParts };
    }
  }
  return null;
}

export function generate(seed, tag = 'rush-shards', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  let scenario;
  let good = null;
  // Draw again when even the largest build cannot carry the hot key.
  while (!good) {
    const writeHeavy = random() < 0.5;
    scenario = {
      model: 'shards',
      ordinaryRps: pick(loads([2000, 3000, 4000, 5000, 6000, 8000], level)),
      hot: writeHeavy
        ? { readsPerSecond: pick([50, 100, 200]), writesPerSecond: pick([1200, 1500, 1800, 2400, 3000]) }
        : { readsPerSecond: pick([400, 500, 600]), writesPerSecond: pick([50, 100, 200]) },
      shard: { capacityRps: pick([800, 1000, 1200, 1500]), unitCost: pick([80, 100, 120, 150]) },
      readMs: pick([5, 8, 10, 12]),
      gatherMs: pick([1, 2, 3]),
      targets: { hotReadMs: 0, budget: 0 },
    };
    // Targets are set after the search, so the load check alone decides it.
    good = smallest(scenario);
  }
  const { shard, readMs, gatherMs, targets } = scenario;
  targets.hotReadMs = readMs + (good.hotParts - 1) * gatherMs + pick([0, 1, 2, 3]);
  targets.budget = good.shards * shard.unitCost + pick([0, 10, 20]);

  // Then break it: the wrong number of parts or of shards.
  const broken = [
    { ...good, hotParts: good.hotParts - 1 },
    { ...good, hotParts: 1 },
    { ...good, hotParts: good.hotParts + pick([3, 4, 5]) },
    { ...good, shards: good.shards - 1 },
    { ...good, shards: good.shards + pick([2, 3]) },
  ].filter((b) => b.shards >= 1 && b.shards <= 20 && b.hotParts >= 1 && b.hotParts <= 12);
  const build = pick(broken.filter((b) => !report({ scenario }, b).pass));

  const made = {
    id: `rush-shards-seed-${seed}`,
    tag,
    rules: ['K1305', 'K1323', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it carries the load and meets every target.',
    scenario,
    build,
  };
  return level ? harden(made, RANGES) : made;
}
