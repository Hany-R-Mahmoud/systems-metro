import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { servers: [1, 20, 1], pollSeconds: [5, 60, 5], pageItems: [20, 200, 20] };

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

// Change rates and intervals where one poll brings 40 to 180 changes, so the page size matters.
const PACES = [1, 2, 4, 5, 10, 12]
  .flatMap((changes) => [10, 15, 20, 30, 40, 60].map((seconds) => [changes, seconds]))
  .filter(([changes, seconds]) => changes * seconds >= 40 && changes * seconds <= 180);

export function generate(seed, tag = 'rush-poll', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];

  // The passing build comes first: all changes of one poll fit on one page.
  const [changesPerSecond, pollSeconds] = pick(PACES);
  const pageItems = Math.ceil((changesPerSecond * pollSeconds) / 20) * 20 + pick([0, 20]);
  const server = { capacityRps: pick([100, 200]), unitCost: pick([40, 50, 60, 80]) };
  const good = { servers: pick(loads([2, 3, 4, 5, 6, 8], level)), pollSeconds, pageItems };
  const baseMs = pick([20, 40, 60]);
  const itemMs = pick([1, 2]);
  const scenario = {
    model: 'poll',
    partners: good.servers * server.capacityRps * pollSeconds,
    changesPerSecond,
    baseMs,
    itemMs,
    server,
    targets: {
      waitSeconds: pollSeconds,
      pageMs: baseMs + itemMs * pageItems + pick([0, 10, 20]),
      budget: good.servers * server.unitCost + pick([0, 10, 20]),
    },
  };

  // Then break it: ask too rarely or too often, pages too big or too small, a server short or too many.
  const broken = [
    { ...good, pollSeconds: pollSeconds + 10 },
    { ...good, pollSeconds: Math.max(5, Math.floor(pollSeconds / 10) * 5) },
    { ...good, pageItems: pageItems + 60 },
    { ...good, pageItems: 20 },
    { ...good, servers: good.servers - 1 },
    { ...good, servers: good.servers + 3 },
  ].filter((build) => build.pollSeconds <= 60 && build.pageItems <= 200 && !report({ scenario }, build).pass);

  const made = {
    id: `rush-poll-seed-${seed}`,
    tag,
    rules: ['K233', 'K1321', 'K234', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it meets every target.',
    scenario,
    build: pick(broken),
  };
  return level ? harden(made, RANGES) : made;
}
