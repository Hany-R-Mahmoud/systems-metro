import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { nodes: [1, 9, 1], batch: [10, 120, 10] };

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

export function generate(seed, tag = 'rush-log', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];

  // The smallest cluster that survives the losses, and the smallest batch its leader can keep up with.
  // Drawn again until that batch is inside the control's range.
  let lostNodes, nodes, writesPerSecond, messagesPerSecond, smallest;
  do {
    lostNodes = pick([1, 2, 3]);
    nodes = 2 * lostNodes + 1;
    writesPerSecond = pick(loads([1000, 2000, 4000, 5000, 8000, 10000, 16000, 20000], level));
    messagesPerSecond = pick([400, 500, 800, 1000]);
    smallest = Math.max(10, Math.ceil((writesPerSecond * (nodes - 1)) / messagesPerSecond / 10) * 10);
  } while (smallest > 100);
  const scenario = {
    model: 'log',
    writesPerSecond,
    roundTripMs: pick([2, 4, 6, 8]),
    saveMs: pick([2, 4, 5]),
    node: { messagesPerSecond, unitCost: pick([80, 100, 120, 150]) },
    targets: { lostNodes, commitMs: 0, budget: 0 },
  };

  const good = { nodes, batch: smallest + pick([0, 10, 20]) };
  const got = report({ scenario }, good).values;
  scenario.targets.commitMs = Math.ceil(Number(got.commitMs)) + pick([0, 1, 2]);
  scenario.targets.budget = Number(got.cost) + pick([0, 20, 40]);

  // Then break it: one node short, a batch of the wrong size, or more nodes than the budget buys.
  const broken = [
    { ...good, nodes: nodes - 1 },
    { ...good, batch: smallest - 10 },
    { ...good, batch: Math.min(120, good.batch * 3) },
    { ...good, nodes: Math.min(9, nodes + pick([1, 2])) },
  ].filter((build) => build.batch >= 10 && !report({ scenario }, build).pass);

  const made = {
    id: `rush-log-seed-${seed}`,
    tag,
    rules: ['K831', 'K817', 'K832', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it meets every target.',
    scenario,
    build: pick(broken),
  };
  return level ? harden(made, RANGES) : made;
}
