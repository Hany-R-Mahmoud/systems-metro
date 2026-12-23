import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { edgeSites: [0, 20, 1], shield: [false, true], originServers: [0, 20, 1] };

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

export function generate(seed, tag = 'rush-video', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const scenario = {
    model: 'video',
    viewers: pick(loads([20000, 40000, 50000, 80000, 100000, 200000], level)),
    bitrateMbps: pick([2, 3, 4, 5, 8]),
    edge: {
      gbps: pick([100, 200]),
      hitRatio: pick(['0.7', '0.8', '0.9']),
      latencyMs: pick([10, 20, 30]),
      unitCost: pick([200, 300, 400]),
    },
    shield: { hitRatio: pick(['0.5', '0.6', '0.75', '0.8']), latencyMs: pick([40, 50, 60]), unitCost: pick([200, 300, 400]) },
    origin: { gbps: pick([40, 50]),latencyMs: pick([150, 200, 250, 300]), unitCost: pick([100, 150, 200]) },
    targets: { segmentMs: 0, budget: 0 },
  };
  const at = (build) => report({ scenario }, build);
  const edgeSites = Math.ceil((scenario.viewers * scenario.bitrateMbps) / 1000 / scenario.edge.gbps);
  const sized = (shield) => {
    const gbps = Number(at({ edgeSites, shield, originServers: 0 }).values.originGbps);
    return { edgeSites, shield, originServers: Math.ceil(gbps / scenario.origin.gbps) };
  };

  // First a build that passes, then targets just loose enough for it.
  const shieldIsTheAnswer = random() < 0.5;
  const good = sized(shieldIsTheAnswer);
  if (!shieldIsTheAnswer) {
    // Price the shield above the origin servers it would save, so it never pays for itself here.
    const saved = (good.originServers - sized(true).originServers) * scenario.origin.unitCost;
    scenario.shield.unitCost = saved + pick([100, 200, 300]);
  }
  const got = at(good).values;
  scenario.targets = {
    // The shield saves at least 4.5 ms on the mean, so a slack of 2 ms still needs it.
    segmentMs: Math.ceil(Number(got.segmentMs)) + pick(shieldIsTheAnswer ? [0, 1, 2] : [0, 5, 10]),
    budget: Math.ceil(Number(got.cost) / 10) * 10 + pick([0, 20, 50]),
  };

  // Then break it: the wrong toggle, or a count too low or too high.
  const build = pick([
    shieldIsTheAnswer ? sized(false) : { ...good, shield: true },
    { ...good, edgeSites: edgeSites - 1 },
    { ...good, originServers: good.originServers - 1 },
    { ...good, edgeSites: edgeSites + 2 },
  ]);

  const made = {
    id: `rush-video-seed-${seed}`,
    tag,
    rules: ['K1315', 'K1316', 'K1319'],
    synthetic: true,
    ask: 'Change the build until it carries the load and meets every target.',
    scenario,
    build,
  };
  return level ? harden(made, RANGES) : made;
}
