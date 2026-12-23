// Cause step of K5 and K408: set a lifetime that spares the origin without giving old data for too long.
const BELIEF = 'A lifetime longer than the time old data is allowed would always break that limit.';
const RULES = ['K5', 'K408'];
const LONGEST = 60; // the dial's top, also in family.json

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One entry per request: whether it went to the origin, the copy's age and whether the answer is too old.
function play(c, lifetime) {
  let brought = null;
  let trips = 0;
  return c.requests.map((now) => {
    const trip = brought === null || lifetime <= now - brought;
    if (trip) { brought = now; trips++; }
    // The first change the copy has missed.
    const change = c.changes.find((at) => at > brought && at < now);
    return { now, trip, trips, age: now - brought, late: change === undefined ? 0 : now - change };
  });
}

function outcome(c, lifetime) {
  const steps = play(c, lifetime);
  return { trips: steps.at(-1).trips, tooOld: steps.filter((s) => s.late > c.oldFor).map((s) => s.now) };
}

export function judge(c, answer) {
  const lifetime = answer?.lifetime;
  if (!Number.isInteger(lifetime) || lifetime < 1 || lifetime > LONGEST) return { correct: false };
  const { trips, tooOld } = outcome(c, lifetime);
  const late = tooOld.length;
  const notes = [
    `${trips} ${trips === 1 ? 'trip' : 'trips'} to the origin, ${c.maxTrips} allowed.`,
    late ? `${late} ${late === 1 ? 'request gets' : 'requests get'} old data over ${c.oldFor} s after a change.`
      : `No request gets old data over ${c.oldFor} s after a change.`,
  ];
  return { correct: trips <= c.maxTrips && !late, trips, tooOld, notes };
}

const lifetimes = () => Array.from({ length: LONGEST }, (_, i) => i + 1);

export function solve(c) {
  const right = lifetimes().filter((lifetime) => judge(c, { lifetime }).correct).map((lifetime) => ({ lifetime }));
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { lifetime: c.oldFor } },
    extremes: [{ lifetime: 1 }, { lifetime: LONGEST }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const lifetime = answer?.lifetime ?? 1;
  const { trips, tooOld } = outcome(c, lifetime);
  const frames = play(c, lifetime).map((s, at) => ({
    at,
    board: {
      token: s.trip ? 'origin' : 'cache',
      badges: { cache: `age ${s.age} s`, origin: `trips ${s.trips}` },
    },
    note: s.trip ? `${s.now} s: trip ${s.trips} to the origin`
      : s.late > c.oldFor ? `${s.now} s: old data, ${s.late} s after the change`
        : s.late ? `${s.now} s: old data, only ${s.late} s after the change`
          : `${s.now} s: the cache answers, age ${s.age} s`,
  }));
  return [...frames, {
    board: { badges: { origin: `trips ${trips}` } },
    note: `Trips: ${trips}, ${c.maxTrips} allowed. Requests with too old data: ${tooOld.length}`,
  }];
}

const askOf = (c) => `Set a lifetime: at most ${c.maxTrips} trips to the origin, and old data at most ${c.oldFor} s after a change.`;
const changesOf = (changes) => changes.map((at) => `${at} s`).join(' and ');

export function generate(seed, tag = 'ttl-fresh-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 20000; tries++) {
    const size = hard ? 8 + int(4) : 5 + int(3);
    const requests = [0];
    while (requests.length < size) requests.push(requests.at(-1) + 4 + int(9));
    const changes = new Set();
    while (changes.size < (hard ? 2 : 1)) {
      const at = 1 + int(requests.at(-1) - 1);
      if (!requests.includes(at)) changes.add(at);
    }
    const c = { requests, changes: [...changes].sort((a, b) => a - b), oldFor: 4 + int(11) };
    const all = lifetimes().map((lifetime) => ({ lifetime, ...outcome(c, lifetime) }));
    const safe = all.filter((x) => !x.tooOld.length);
    const maxTrips = Math.min(...safe.map((x) => x.trips));
    const right = safe.filter((x) => x.trips === maxTrips);
    // The longest lifetime must give old data, and one just past the allowed time must take too many trips.
    if (maxTrips < 2 || right.length > (hard ? 6 : 20)) continue;
    if (!all.at(-1).tooOld.length || all[c.oldFor].trips <= maxTrips) continue;
    const made = { ...c, maxTrips };
    return {
      id: `ttl-fresh-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(made), ...made,
      board: { changes: changesOf(made.changes) },
    };
  }
  throw new Error(`ttl-fresh-cause: no case for seed ${seed}`);
}
