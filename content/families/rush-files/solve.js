import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { copies: [1, 8, 1], originServers: [0, 20, 1], edge: [false, true] };

export function accepts(c) {
  const found = findPass(c, RANGES);
  return found ? [found] : [];
}

const KEEP_TARGETS = ['0.999', '0.9999', '0.99999', '0.999999'];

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

export function generate(seed, tag = 'rush-files', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];

  // Either the edge is what meets the read time, or traffic is small and the edge is not worth its price.
  const edgeIsTheAnswer = random() < 0.5;
  const scenario = {
    model: 'files',
    storedTB: pick([50, 100, 200, 400]),
    copyLoss: pick(['0.01', '0.02', '0.05']),
    storage: { unitCost: pick([4, 5, 6, 8]) },
    downloadGbps: pick(loads(edgeIsTheAnswer ? [20, 40, 60, 80] : [4, 8, 10], level)),
    origin: { gbps: pick([10, 20]), latencyMs: pick([60, 80, 100, 120]), unitCost: pick([80, 100, 150]) },
    edge: {
      hitRatio: pick(['0.6', '0.7', '0.8', '0.9']),
      latencyMs: pick([10, 20, 30]),
      unitCost: pick([400, 600, 900]),
    },
    targets: { keepChance: pick(KEEP_TARGETS), readMs: 0, budget: 0 },
  };
  const at = (build) => report({ scenario }, build);
  const ok = (build, id) => at(build).checks.find((one) => one.id === id).ok;
  const serversFor = (edge) =>
    Math.ceil(Number(at({ copies: 1, originServers: 0, edge }).values.originGbps) / scenario.origin.gbps);

  // First a build that passes, then targets just loose enough for it.
  const good = { copies: 1, originServers: serversFor(edgeIsTheAnswer), edge: edgeIsTheAnswer };
  while (!ok(good, 'keep')) good.copies += 1;
  const got = at(good).values;
  scenario.targets.readMs = edgeIsTheAnswer
    ? Math.ceil(Number(got.readMs) / 5) * 5 + pick([0, 5])
    : scenario.origin.latencyMs + pick([0, 10, 20]);
  scenario.targets.budget = Math.ceil(Number(got.cost) / 100) * 100 + pick([0, 100]);

  // Then break it: the wrong toggle, or one count too few or too many.
  const fewerCopies = { ...good, copies: good.copies - 1 };
  const fewerServers = { ...good, originServers: good.originServers - 1 };
  const build = pick(
    edgeIsTheAnswer
      ? [
          { ...good, edge: false, originServers: serversFor(false) },
          fewerCopies,
          fewerServers,
          { ...good, copies: good.copies + 2 },
        ]
      : [{ ...good, edge: true }, fewerCopies, fewerServers],
  );

  const made = {
    id: `rush-files-seed-${seed}`,
    tag,
    rules: ['K1314', 'K1315', 'K1316', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it carries the load and meets every target.',
    scenario,
    build,
  };
  return level ? harden(made, RANGES) : made;
}
