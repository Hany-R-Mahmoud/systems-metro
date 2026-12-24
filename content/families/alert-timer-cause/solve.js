// Cause step of K1014 to K1016: set a limit and a wait that page for the real outage and at no other check.
const BELIEF = 'A higher limit is enough to keep a short spike from paging, so the page needs no wait.';
const RULES = ['K1016', 'K1014', 'K1015'];
// The dials, also in family.json.
const LIMITS = 20;
const WAITS = 8;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const time = (check) => `9:${String(check).padStart(2, '0')}`;

// One entry per check: how many bad checks in a row, and whether the alert is firing.
function play(c, limit, wait) {
  let run = 0;
  return c.readings.map((reading, i) => {
    run = reading > limit ? run + 1 : 0;
    return { check: i + 1, reading, run, firing: run > wait };
  });
}

const within = (c, check) => check >= c.outage[0] && check <= c.outage[1];
const inRange = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
const valid = (answer) => inRange(answer?.limit, 1, LIMITS) && inRange(answer?.wait, 0, WAITS);

export function judge(c, answer) {
  if (!valid(answer)) return { correct: false };
  const pages = play(c, answer.limit, answer.wait).filter((s) => s.firing).map((s) => s.check);
  const first = pages.find((check) => within(c, check));
  const outside = pages.filter((check) => !within(c, check));
  const paged = pages.length > 0;
  const inTime = first !== undefined && first <= c.by;
  const falsePage = outside.length > 0;
  const never = answer.wait ? `no run of readings above ${answer.limit}% lasted ${answer.wait} min from its first check` : `no reading was above ${answer.limit}%`;
  const notes = !paged ? [`The alert never fired: ${never}.`] : [
    falsePage ? `Paged outside the outage, first at ${time(outside[0])}.` : 'No page outside the outage.',
    first === undefined ? 'The outage itself never paged.' : `Outage first paged at ${time(first)}; the ask was page by ${time(c.by)}.`,
  ];
  return { correct: inTime && !falsePage, paged, inTime, falsePage, notes };
}

export function solve(c) {
  const right = [];
  for (let limit = 1; limit <= LIMITS; limit++) {
    for (let wait = 0; wait <= WAITS; wait++) if (judge(c, { limit, wait }).correct) right.push({ limit, wait });
  }
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { limit: 10, wait: 0 } },
    extremes: [{ limit: 1, wait: 0 }, { limit: LIMITS, wait: WAITS }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const limit = answer?.limit ?? LIMITS;
  const wait = answer?.wait ?? 0;
  let pages = 0;
  const frames = play(c, limit, wait).map((s, at) => {
    if (s.firing) pages++;
    const state = s.firing ? 'firing' : s.run ? 'waiting' : 'quiet';
    const said = s.firing ? 'page' : s.run ? 'bad, waiting' : 'good';
    return {
      at,
      board: { badges: { mon: state, oncall: `pages ${pages}` } },
      note: `${time(s.check)}: ${s.reading}%, ${said}${within(c, s.check) ? ' (outage)' : ''}`,
    };
  });
  // Both goals in one line: when the outage paged, and the pages outside it.
  const fired = play(c, limit, wait).filter((s) => s.firing).map((s) => s.check);
  const first = fired.find((check) => within(c, check));
  const outside = fired.filter((check) => !within(c, check)).length;
  const inside = first === undefined ? 'Outage never paged' : `Outage paged ${time(first)}, asked by ${time(c.by)}`;
  return [...frames, { board: { badges: { mon: 'done', oncall: `pages ${pages}` } }, note: `${inside}; outside: ${outside}` }];
}

const askOf = (c) => `Set limit and wait: page by ${time(c.by)} for the outage, and never outside it.`;
const boardOf = (c) => ({
  outage: `${time(c.outage[0])} to ${time(c.outage[1])}`,
  by: time(c.by),
  readings: c.readings.map((reading, i) => ({ label: `${reading}%`, sub: time(i + 1) })),
});

export function generate(seed, tag = 'alert-timer-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  const times = (n, make) => Array.from({ length: n }, make);
  // At level 1 the quiet checks stay at 0 or 1, so no limit can stretch the outage's run backwards.
  const quiet = () => int(hard ? 2 : 4);
  const high = 11 + int(8);
  const spike = times(hard ? 3 : 1 + int(2), () => high + int(3));
  const low = 4 + int(5);
  const size = 4 + int(2);
  const down = times(size, () => low + int(3));
  const gap = [int(2), ...times(int(2), quiet)];
  const spare = 12 - spike.length - gap.length - size;
  const lead = times(int(spare + 1), quiet);
  const tail = times(spare - lead.length, quiet);
  const spikeFirst = int(3) > 0;
  const readings = [...lead, ...(spikeFirst ? spike : down), ...gap, ...(spikeFirst ? down : spike), ...tail];
  const from = lead.length + 1 + (spikeFirst ? spike.length + gap.length : 0);
  // A wait as long as the spike always fits before the deadline.
  const by = from + spike.length + (hard ? 0 : int(size - spike.length));
  const c = { readings, outage: [from, from + size - 1], by };
  return { id: `alert-timer-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(c), ...c, board: boardOf(c) };
}
