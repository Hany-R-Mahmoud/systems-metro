import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { edgeServers: [1, 24, 1], lanes: [1, 8, 1] };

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

export function generate(seed, tag = 'rush-lanes', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];

  // First a build that passes. Draw again until it needs a fleet the screen can hold.
  let scenario;
  let good;
  do {
    scenario = {
      model: 'lanes',
      pagesPerSecond: pick(loads([200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000], level)),
      filesPerPage: pick([12, 18, 20, 24, 30, 36, 40]),
      holdSeconds: pick([5, 10, 20, 30]),
      roundTripMs: pick([20, 40, 50, 80, 100]),
      edge: { connections: pick([10000, 20000, 40000]), capacityRps: pick([2500, 4000, 5000, 10000]), unitCost: pick([80, 100, 120, 150]) },
      targets: { pageMs: 0, budget: 0 },
    };
    const lanes = pick([2, 3, 4, 5, 6]);
    const forRequests = (scenario.pagesPerSecond * (scenario.filesPerPage + 1)) / scenario.edge.capacityRps;
    const forOpen = (scenario.pagesPerSecond * lanes * scenario.holdSeconds) / scenario.edge.connections;
    good = { edgeServers: Math.ceil(Math.max(forRequests, forOpen)), lanes };
  } while (good.edgeServers < 2 || good.edgeServers > 20);
  const got = report({ scenario }, good).values;
  scenario.targets = { pageMs: Number(got.pageMs), budget: Number(got.cost) + pick([0, 20, 50]) };

  // Then break it: one server short, too few or too many connections, or servers to spare.
  const broken = [
    { ...good, edgeServers: good.edgeServers - 1 },
    { ...good, lanes: good.lanes - 1 },
    { ...good, lanes: 1 },
    { ...good, lanes: 8 },
    { ...good, edgeServers: good.edgeServers + 2 },
  ].filter((build) => !report({ scenario }, build).pass);

  const made = {
    id: `rush-lanes-seed-${seed}`,
    tag,
    rules: ['K133', 'K1312', 'K1321', 'K1319'],
    synthetic: true,
    ask: 'New visitors load a page over HTTPS with HTTP/1.1. Change the build until every target is met.',
    scenario,
    build: pick(broken),
  };
  return level ? harden(made, RANGES) : made;
}
