import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { appServers: [1, 30, 1], dbCopies: [1, 20, 1], cache: [false, true] };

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

export function generate(seed, tag = 'rush-shortener', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  // Either many links repeat and the cache is needed, or few do and it costs more than it saves.
  const cacheHelps = random() < 0.5;
  const scenario = {
    model: 'shortener',
    readsPerSecond: pick(loads([1000, 2000, 3000, 4000, 6000, 8000], level)),
    writesPerSecond: pick([50, 100, 200, 300, 400]),
    app: { capacityRps: pick([500, 800, 1000]), latencyMs: pick([5, 10, 15]), unitCost: pick([30, 40, 60]) },
    db: { capacityRps: pick([1000, 1500, 2000]), latencyMs: pick([20, 30, 40]), unitCost: pick([80, 100, 150]) },
    cache: {
      hitRatio: pick(cacheHelps ? ['0.8', '0.9', '0.95'] : ['0.1', '0.2', '0.3']),
      latencyMs: pick([1, 2, 3]),
      unitCost: pick(cacheHelps ? [60, 100, 150] : [200, 300, 400]),
    },
    targets: { redirectMs: 0, budget: 0 },
  };
  const run = (build) => report({ scenario }, build);

  // First a build that passes, then targets just loose enough for it.
  const perServer = scenario.app.capacityRps;
  const good = {
    appServers: Math.ceil((scenario.readsPerSecond + scenario.writesPerSecond) / perServer) + pick([0, 1]),
    dbCopies: 1,
    cache: cacheHelps,
  };
  while (!run(good).checks.find((one) => one.id === 'dbLoad').ok) good.dbCopies++;
  const got = run(good).values;
  scenario.targets = {
    redirectMs: Math.ceil(Number(got.redirectMs)) + pick([0, 1, 2]),
    budget: Math.ceil(Number(got.cost) / 10) * 10 + pick([0, 10, 20]),
  };

  // Then break it: one part short, the cache the wrong way round, or more than the budget pays for.
  const broken = [
    { ...good, appServers: good.appServers - 1 },
    { ...good, dbCopies: Math.max(1, good.dbCopies - 1) },
    { ...good, cache: !good.cache },
    { ...good, appServers: Math.min(30, good.appServers + 5) },
  ].filter((build) => !run(build).pass);

  const made = {
    id: `rush-shortener-seed-${seed}`,
    tag,
    rules: ['K1304', 'K1321', 'K11', 'K1319'],
    synthetic: true,
    ask: 'Change the build until redirects are fast enough and every target holds.',
    scenario,
    build: pick(broken),
  };
  return level ? harden(made, RANGES) : made;
}
