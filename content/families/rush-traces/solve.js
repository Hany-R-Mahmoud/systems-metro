import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { sharePercent: [5, 60, 5], collectors: [0, 12, 1], storeNodes: [0, 12, 1] };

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

export function generate(seed, tag = 'rush-traces', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];

  // First a passing build. Draw again until both node counts are about as big as in a written case.
  let scenario;
  let good;
  do {
    const requestsPerSecond = pick(loads([800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000], level));
    const traceKB = pick([10, 20, 30]);
    const daysKept = pick([1, 3, 7]);
    const rarePerDay = pick([100, 200, 300, 400, 500, 600]);
    const collector = { tracesPerSecond: pick([100, 200, 250, 500]), unitCost: pick([20, 30, 40]) };
    const store = { gigabytes: pick([500, 1000, 2000, 5000]), unitCost: pick([40, 50, 60]) };
    const sharePercent = pick([10, 15, 20, 25, 30, 35, 40]);
    const kept = (requestsPerSecond * sharePercent) / 100;
    good = {
      sharePercent,
      collectors: Math.ceil(kept / collector.tracesPerSecond),
      storeNodes: Math.ceil((kept * 86400 * daysKept * traceKB) / 1000000 / store.gigabytes),
    };
    const targets = { rareKept: (rarePerDay * sharePercent) / 100, budget: 0 };
    scenario = { model: 'traces', requestsPerSecond, traceKB, daysKept, rarePerDay, collector, store, targets };
  } while (good.collectors < 2 || good.collectors > 8 || good.storeNodes < 2 || good.storeNodes > 8);

  const { collector, store, targets } = scenario;
  const cost = (b) => b.collectors * collector.unitCost + b.storeNodes * store.unitCost;
  targets.budget = cost(good) + pick([0, 10, 20]);

  // Then break it: share too small, one node short, nodes to spare, or a bigger share on the same nodes.
  const broken = [
    { ...good, sharePercent: good.sharePercent - 5 },
    { ...good, collectors: good.collectors - 1 },
    { ...good, storeNodes: good.storeNodes - 1 },
    { ...good, collectors: good.collectors + 2 },
    { ...good, storeNodes: good.storeNodes + 2 },
    { ...good, sharePercent: good.sharePercent + 10 },
  ].filter((b) => !report({ scenario }, b).pass);
  const build = { ...pick(broken) };

  const made = {
    id: `rush-traces-seed-${seed}`,
    tag,
    rules: ['K1030', 'K1321', 'K1026', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it keeps enough traces and meets every target.',
    scenario,
    build,
  };
  return level ? harden(made, RANGES) : made;
}
