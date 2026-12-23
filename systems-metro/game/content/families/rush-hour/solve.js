import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { appServers: [1, 20, 1], dbNodes: [1, 20, 1], cache: [false, true] };

export function accepts(c) {
  const found = findPass(c, RANGES);
  return found ? [found] : [];
}

const AVAILABILITY_TARGETS = ['0.99', '0.995', '0.999', '0.9995', '0.9999', '0.99999'];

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

export function generate(seed, tag = 'rush-hour', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const scenario = {
    requestsPerSecond: pick(loads([1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000], level)),
    app: {
      capacityRps: pick([400, 500, 600, 800]),
      latencyMs: pick([10, 15, 20, 25, 30]),
      unitCost: pick([30, 40, 50, 60]),
      availability: pick(['0.98', '0.99', '0.995']),
    },
    db: {
      capacityRps: pick([400, 500, 600, 800]),
      latencyMs: pick([30, 40, 50, 60, 80]),
      unitCost: pick([100, 120, 150, 200]),
      availability: pick(['0.99', '0.995']),
    },
    cache: {
      hitRatio: pick(['0.6', '0.7', '0.75', '0.8', '0.9']),
      latencyMs: pick([1, 2, 3]),
      unitCost: pick([40, 60, 80, 100]),
    },
    targets: { meanLatencyMs: 0, budget: 0, availability: '0' },
  };
  const values = (build) =>
    Object.fromEntries(Object.entries(report({ scenario }, build).values).map(([name, text]) => [name, Number(text)]));

  // First a build that passes, then targets just loose enough for it.
  const cacheIsTheAnswer = random() < 0.5;
  const good = { appServers: 1, dbNodes: 1, cache: cacheIsTheAnswer || random() < 0.5 };
  const need = values(good);
  good.appServers = need.appServersNeeded + pick([0, 1]);
  good.dbNodes = Math.max(2, need.dbNodesNeeded) + pick([0, 1]);
  const got = values(good);
  const uptime = report({ scenario }, good).checks.find((one) => one.id === 'availability').actual;
  scenario.targets = {
    meanLatencyMs: Math.ceil(got.meanLatencyMs) + pick([0, 1, 2, 3]),
    budget: Math.ceil(got.cost / 10) * 10 + pick([0, 10, 20]),
    // Compared as text: both are plain "0.…" decimals, and a float would round 0.99989999… up to 0.9999.
    // `uptime` is rounded down, so it never overstates.
    availability: AVAILABILITY_TARGETS.findLast((target) => target <= uptime),
  };

  // Then break it. Without its cache the latency target is out of reach; otherwise a node count is wrong.
  const build = cacheIsTheAnswer
    ? { ...good, cache: false, dbNodes: pick([good.dbNodes, values({ ...good, cache: false }).dbNodesNeeded]) }
    : pick([
        { ...good, appServers: need.appServersNeeded - 1 },
        { ...good, dbNodes: Math.max(1, need.dbNodesNeeded - 1) },
        { ...good, appServers: good.appServers + 4 },
      ]);

  const made = {
    id: `rush-hour-seed-${seed}`,
    tag,
    rules: ['K7', 'K8', 'K9', 'K10', 'K11', 'K12'],
    synthetic: true,
    ask: 'Change the build until it carries the load and meets every target.',
    scenario,
    build,
  };
  return level ? harden(made, RANGES) : made;
}
