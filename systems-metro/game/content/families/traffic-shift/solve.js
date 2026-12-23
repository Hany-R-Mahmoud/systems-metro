const ONE = 'Order the steps until only one set of copies is left.';
const TWO = 'For each release, order the steps until only one set of copies is left.';
const SERVICES = ['Parcel desk', 'Seat booking', 'Recipe feed', 'Meter intake', 'Chess lobby', 'Tide alerts', 'Loan calculator', 'Ticket scanner'];
const NAME = { 'blue-green': 'Blue-green', canary: 'Canary' };
const SHOWS = { none: 'nowhere', 'private-test': 'in private test', 'real-traffic': 'on real users' };
const FAILS = { 'blue-green': ['none', 'private-test', 'real-traffic'], canary: ['none', 'real-traffic'] };
const FLOWS = {
  'blue-green': {
    none: ['start', 'test', 'all', 'watch', 'drop-old'],
    'private-test': ['start', 'test', 'drop-new'],
    'real-traffic': ['start', 'test', 'all', 'watch', 'back', 'drop-new'],
  },
  canary: {
    none: ['start', 'some', 'watch', 'all', 'drop-old'],
    'real-traffic': ['start', 'some', 'watch', 'back', 'drop-new'],
  },
};

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rulesOf = (releases) => [...new Set(releases.map((r) => (r.strategy === 'blue-green' ? 'K1019' : 'K1020')))].sort();

export function solve(c) {
  return { answer: { parts: c.releases.map((r) => [...FLOWS[r.strategy][r.fails]]) }, rules: rulesOf(c.releases) };
}

function board(releases) {
  let facts;
  if (releases.length === 1) {
    const [r] = releases;
    facts = [['Release', NAME[r.strategy]], ['Service', r.service], ['Problem shows', SHOWS[r.fails]]];
    if (r.strategy === 'canary') facts.push(['Canary share', `${r.share}%`]);
  } else {
    facts = releases.map((r) => [r.service, `${NAME[r.strategy]}${r.strategy === 'canary' ? ` ${r.share}%` : ''}, problem shows ${SHOWS[r.fails]}`]);
  }
  return { facts: facts.map(([label, value]) => ({ label, value })), parts: releases.map((r) => ({ label: r.service })) };
}

export function generate(seed, tag = 'traffic-shift', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const make = (service, strategy, fails) => (strategy === 'canary'
    ? { service, strategy, fails, share: 1 + int(25) }
    : { service, strategy, fails });
  const pick = (list) => list[int(list.length)];
  const first = int(SERVICES.length);
  let releases;
  if (level === 1) {
    const second = (first + 1 + int(SERVICES.length - 1)) % SERVICES.length;
    const strategies = int(2) ? ['blue-green', 'canary'] : ['canary', 'blue-green'];
    const fails = strategies.map((s) => pick(FAILS[s]));
    // At least one release has a problem.
    if (fails.every((f) => f === 'none')) {
      const i = int(2);
      fails[i] = pick(FAILS[strategies[i]].slice(1));
    }
    releases = [first, second].map((service, i) => make(SERVICES[service], strategies[i], fails[i]));
  } else {
    const strategy = pick(['blue-green', 'canary']);
    releases = [make(SERVICES[first], strategy, pick(FAILS[strategy]))];
  }
  return {
    id: `traffic-shift-seed-${seed}`, tag, rules: rulesOf(releases), ask: releases.length === 1 ? ONE : TWO,
    releases, board: board(releases),
  };
}
