import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { appServers: [1, 20, 1], poolSize: [5, 200, 5] };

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

export function generate(seed, tag = 'rush-pool', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const app = { capacityRps: pick([400, 500, 800]), unitCost: pick([40, 50, 60]) };
  const db = { maxConnections: 0 };
  const targets = { budget: 0 };
  const scenario = {
    model: 'pool',
    requestsPerSecond: pick(loads([1000, 1500, 2000, 3000, 4000, 5000, 6000], level)),
    app,
    holdMs: pick([20, 30, 40, 50, 60, 80, 100]),
    spareShare: pick(['0.2', '0.25', '0.5']),
    db,
    targets,
  };
  const needed = Number(report({ scenario }, { appServers: 1, poolSize: 5 }).values.connectionsNeeded);
  const sized = (appServers) => Math.ceil(needed / appServers / 5) * 5;

  // First a build that passes, then a database limit and a budget just loose enough for it.
  const fewest = Math.ceil(scenario.requestsPerSecond / app.capacityRps);
  const appServers = fewest + pick([0, 1, 2]);
  const good = { appServers, poolSize: sized(appServers) + pick([0, 5]) };
  db.maxConnections = Math.ceil((good.appServers * good.poolSize) / 10) * 10 + pick([0, 10, 20]);
  targets.budget = good.appServers * app.unitCost + pick([0, 10, 20]);

  // Then break it: a pool too small or too big, too few app servers, or too many.
  const broken = [
    { ...good, poolSize: sized(appServers) - 5 },
    { ...good, poolSize: (Math.floor(db.maxConnections / appServers / 5) + pick([1, 2, 4])) * 5 },
    { appServers: fewest - 1, poolSize: sized(Math.max(1, fewest - 1)) },
    { ...good, appServers: appServers + pick([2, 3, 4]) },
  ].filter((b) => b.appServers >= 1 && b.appServers <= 20 && b.poolSize >= 5 && b.poolSize <= 200);
  const build = pick(broken.filter((b) => !report({ scenario }, b).pass));

  const made = {
    id: `rush-pool-seed-${seed}`,
    tag,
    rules: ['K1321', 'K1302', 'K1303', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it carries the load and meets every target.',
    scenario,
    build,
  };
  return level ? harden(made, RANGES) : made;
}
