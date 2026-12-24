import { findPass, harden, loads, report } from '../_model/model.js';

export { judge, solve } from '../_model/model.js';

// The ranges of view.parts in family.json.
const RANGES = { servers: [0, 30, 1], rounds: [100, 1000, 100], tokenMinutes: [5, 60, 5] };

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

export function generate(seed, tag = 'rush-signin', level = 0) {
  // Level 1 draws from its own stream, so it is not the level 0 case with a new budget.
  const random = randomFrom(level ? ~seed : seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const loginsPerSecond = pick(loads([10, 15, 20, 25, 30, 40, 50, 60, 70, 80], level));
  const activeUsers = pick([90000, 180000, 360000, 540000, 900000, 1200000, 1800000]);
  const hashMs = pick([40, 50, 60, 80]);
  const refreshMs = pick([5, 10, 15, 20]);
  const [workMs, costs] = pick([[2000, [30, 35, 40]], [4000, [55, 60, 70]], [8000, [100, 110, 120]]]);
  const server = { workMs, unitCost: pick(costs) };

  // First a build that works, then targets with a small margin around it.
  const good = { rounds: pick([200, 300, 400, 500, 600, 700, 800]), tokenMinutes: pick([10, 15, 20, 30, 45]) };
  const signInMs = (hashMs * good.rounds) / 100;
  // Multiplied through by the lifetime in seconds, so the division comes last and stays exact enough to round up.
  const seconds = good.tokenMinutes * 60;
  good.servers = Math.ceil((loginsPerSecond * signInMs * seconds + activeUsers * refreshMs) / (seconds * workMs));
  // Redraw from the same stream when the fleet would be trivial or outside the range with room to spare.
  if (good.servers < 2 || good.servers > 20) return generate(seed + 1000003, tag, level);

  const targets = {
    rounds: good.rounds - pick([0, 100]),
    signInMs: Math.ceil((signInMs + pick([0, 30, 60])) / 50) * 50,
    tokenMinutes: good.tokenMinutes + pick([0, 5]),
    budget: good.servers * server.unitCost + pick([0, 10, 20]),
  };
  const scenario = { model: 'signin', loginsPerSecond, activeUsers, hashMs, refreshMs, server, targets };

  // Then break it in one place: one check fails and the rest hold.
  const broken = [
    { ...good, servers: good.servers - 1 },
    { ...good, servers: good.servers + 2 },
    { ...good, rounds: targets.rounds - 100 },
    { ...good, rounds: Math.floor(targets.signInMs / hashMs) * 100 + 100, servers: good.servers + 1 },
    { ...good, tokenMinutes: targets.tokenMinutes + 5 },
    { ...good, tokenMinutes: 5 },
  ].filter(
    (b) =>
      b.servers <= 30 && b.rounds >= 100 && b.rounds <= 1000 && b.tokenMinutes <= 60 &&
      report({ scenario }, b).checks.filter((one) => !one.ok).length === 1,
  );
  const { servers, rounds, tokenMinutes } = pick(broken);

  const made = {
    id: `rush-signin-seed-${seed}`,
    tag,
    rules: ['K1134', 'K1107', 'K1135', 'K1319'],
    synthetic: true,
    ask: 'Change the build until every target of this team is met.',
    scenario,
    build: { servers, rounds, tokenMinutes },
  };
  return level ? harden(made, RANGES) : made;
}
