import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { zones: [1, 6, 1], appServers: [1, 30, 1], dbCopies: [1, 20, 1] };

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

export function generate(seed, tag = 'rush-zones', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const scenario = {
    model: 'zones',
    requestsPerSecond: pick(loads([1200, 2000, 3000, 4000, 6000], level)),
    app: { capacityRps: pick([400, 500, 600, 800]), unitCost: pick([30, 40, 50, 60]) },
    db: { capacityRps: pick([800, 1000, 1500, 2000]), unitCost: pick([80, 100, 150]) },
    zone: { unitCost: pick([20, 100, 200, 400, 600]) },
    targets: { budget: 0 },
  };

  // First the smallest node counts that survive a zone loss, then a budget just loose enough for them.
  const zones = pick([2, 3, 4]);
  const fewest = (part) => {
    const needed = Math.ceil(scenario.requestsPerSecond / part.capacityRps);
    let count = needed;
    while (count - Math.ceil(count / zones) < needed) count++;
    return count;
  };
  const good = { zones, appServers: fewest(scenario.app), dbCopies: fewest(scenario.db) };
  const cost = Number(report({ scenario }, good).values.cost);
  scenario.targets.budget = Math.ceil(cost / 10) * 10 + pick([0, 10, 20]);

  // Then break it: a tier one copy short, everything in one zone, or zones that cost too much.
  const broken = [
    { ...good, appServers: good.appServers - 1 },
    { ...good, dbCopies: good.dbCopies - 1 },
    { ...good, zones: 1 },
    { ...good, zones: zones + 2 },
  ].filter((build) => !report({ scenario }, build).pass);

  const made = {
    id: `rush-zones-seed-${seed}`,
    tag,
    rules: ['K1308', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it survives a zone loss within budget.',
    scenario,
    build: pick(broken),
  };
  return level ? harden(made, RANGES) : made;
}
