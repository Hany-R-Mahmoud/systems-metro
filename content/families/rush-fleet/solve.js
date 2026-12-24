import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { small: [0, 24, 1], large: [0, 12, 1] };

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

export function generate(seed, tag = 'rush-fleet', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const requestsPerSecond = pick(loads([900, 1000, 1200, 1500, 1800, 2000, 2400, 2500, 3000, 3600, 4000, 4500, 5000, 6000], level)) +
    // With half the loads and no budget slack too few cases differ, so a revisit also steps between list values.
    (level ? pick([0, 100, 200, 300]) : 0);
  const small = { capacityRps: pick([300, 400, 500]), unitCost: pick([40, 50, 60]) };
  // A large server takes 3 or 4 small loads and costs a little less per request.
  const size = pick([3, 4]);
  const large = { capacityRps: small.capacityRps * size, unitCost: small.unitCost * (size === 3 ? 2.5 : 3) };
  const targets = { budget: 0 };
  const scenario = { model: 'fleet', requestsPerSecond, small, large, targets };
  const cost = (b) => b.small * small.unitCost + b.large * large.unitCost;
  const survives = (b) => report({ scenario }, b).checks.find((one) => one.id === 'oneDown').ok;

  // First the cheapest one-size fleet that survives a loss, then a budget just loose enough for it.
  const need = (part) => Math.ceil(requestsPerSecond / part.capacityRps) + 1;
  const fleets = [{ small: need(small), large: 0 }, { small: 0, large: need(large) }];
  const good = fleets.sort((a, b) => cost(a) - cost(b))[0];
  targets.budget = cost(good) + pick([0, 10, 20]);

  // Then break it: one server short, the other size at too high a price, or servers to spare.
  const kind = good.small ? 'small' : 'large';
  const broken = [
    { ...good, [kind]: good[kind] - 1 },
    fleets[1],
    { ...good, [kind]: good[kind] + 2 },
  ].filter((b) => b.small <= 24 && b.large <= 12 && (cost(b) > targets.budget || !survives(b)));
  const build = { ...pick(broken) };

  const made = {
    id: `rush-fleet-seed-${seed}`,
    tag,
    rules: ['K1321', 'K1301', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it carries the load and meets every target.',
    scenario,
    build,
  };
  return level ? harden(made, RANGES) : made;
}
