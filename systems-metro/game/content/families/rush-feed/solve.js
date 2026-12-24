import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { workers: [1, 40, 1], storeNodes: [1, 40, 1], mergeStars: [false, true] };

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

export function generate(seed, tag = 'rush-feed', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  // Half the seeds have a star big enough that merging is the answer.
  const merge = random() < 0.5;
  const scenario = {
    model: 'feed',
    ordinary: { postsPerSecond: pick([200, 300, 400, 500]), followers: pick([100, 150, 200]) },
    star: merge
      ? { postsPerSecond: pick(['0.05', '0.1']), followers: pick([2000000, 3000000, 5000000]) }
      : { postsPerSecond: pick(['0.01', '0.02']), followers: pick([500000, 1000000]) },
    feedReadsPerSecond: pick(loads([20000, 30000, 40000], level)),
    starsFollowed: pick([2, 3, 5]),
    worker: { writesPerSecond: pick([5000, 10000]), unitCost: pick([20, 30, 40]) },
    store: { capacityRps: pick([10000, 20000, 25000]), unitCost: pick([50, 60, 80]) },
    readMs: pick([20, 30, 40, 50]),
    mergeMs: pick([40, 60, 80]),
    targets: { feedMs: 0, budget: 0 },
  };
  const at = (build) => report({ scenario }, build);

  // First a build that passes, then targets just loose enough for it.
  const { values } = at({ workers: 1, storeNodes: 1, mergeStars: merge });
  const need = {
    workers: Math.ceil(Number(values.feedWritesPerSecond) / scenario.worker.writesPerSecond),
    storeNodes: Math.ceil(Number(values.storeRps) / scenario.store.capacityRps),
  };
  const good = { workers: need.workers + pick([0, 1]), storeNodes: need.storeNodes + pick([0, 1]), mergeStars: merge };
  const got = at(good).values;
  scenario.targets = {
    feedMs: Number(got.feedMs) + pick([0, 10, 20]),
    budget: Math.ceil(Number(got.cost) / 10) * 10 + pick([0, 10, 20]),
  };

  // Then break it: the wrong choice for stars, too few of a part, or too many.
  const build = pick([
    { ...good, mergeStars: !merge },
    { ...good, workers: need.workers - 1 },
    { ...good, storeNodes: need.storeNodes - 1 },
    { ...good, storeNodes: good.storeNodes + 4 },
  ]);

  const made = {
    id: `rush-feed-seed-${seed}`,
    tag,
    rules: ['K1321', 'K1310', 'K1318', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it carries the load and meets every target.',
    scenario,
    build: { ...build, workers: Math.max(1, build.workers), storeNodes: Math.max(1, build.storeNodes) },
  };
  return level ? harden(made, RANGES) : made;
}
