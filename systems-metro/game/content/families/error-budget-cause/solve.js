// Cause step of K1009 and K1010: set an objective that one outage survives and another breaks.
const BELIEF = 'A budget that is used exactly up already breaks the objective.';
const RULES = ['K1009', 'K1010'];
// The dial, in hundredths of a percent; also in family.json.
const LOW = 9800;
const HIGH = 9999;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const spell = (hundredths) => (hundredths / 100).toFixed(2);
const requestsOf = (c) => (c.daily ? c.perDay * c.days : c.requests);
// The budget in requests is requests x (10000 - target) / 10000; kept multiplied out so it stays whole.
const budgetTimes = (c, hundredths) => requestsOf(c) * (10000 - hundredths);
const met = (c, hundredths, failed) => failed * 10000 <= budgetTimes(c, hundredths);

function setting(answer) {
  const text = answer?.target;
  if (typeof text !== 'string' || !/^\d\d\.\d\d$/.test(text)) return null;
  const hundredths = Number(text.replace('.', ''));
  return hundredths >= LOW && hundredths <= HIGH ? hundredths : null;
}

const word = (isMet) => (isMet ? 'met' : 'missed');

export function judge(c, answer) {
  const at = setting(answer);
  if (at === null) return { correct: false };
  const aFits = met(c, at, c.mustFit);
  const bBreaks = !met(c, at, c.mustBreak);
  const budget = Math.floor(budgetTimes(c, at) / 10000);
  const asAsked = (name, failed) => `Outage ${name}, ${failed} failed requests: objective ${word(met(c, at, failed))}, as asked.`;
  const why = (name, failed) => {
    const isMet = met(c, at, failed);
    if (budgetTimes(c, at) === failed * 10000) return `Outage ${name} uses exactly the budget, ${budget} requests: objective ${word(isMet)}.`;
    return `Outage ${name} fails ${failed} requests, ${isMet ? 'within' : 'over'} the budget of ${budget}: objective ${word(isMet)}.`;
  };
  // A fails fewer requests than B, so at most one of the two goes wrong; its note comes last.
  const notes = !aFits ? [asAsked('B', c.mustBreak), why('A', c.mustFit)]
    : !bBreaks ? [asAsked('A', c.mustFit), why('B', c.mustBreak)]
      : [asAsked('A', c.mustFit), asAsked('B', c.mustBreak)];
  return { correct: aFits && bBreaks, aFits, bBreaks, notes };
}

export function solve(c) {
  const right = [];
  for (let at = LOW; at <= HIGH; at++) if (judge(c, { target: spell(at) }).correct) right.push({ target: spell(at) });
  return {
    answer: right[0],
    accepts: right,
    // The objective at which outage B uses the budget exactly up.
    belief: { text: BELIEF, answer: { target: spell(10000 - (c.mustBreak * 10000) / requestsOf(c)) } },
    extremes: [{ target: spell(LOW) }, { target: spell(HIGH) }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const at = setting(answer) ?? LOW;
  const budget = Math.floor(budgetTimes(c, at) / 10000);
  const outage = (name, failed) => {
    const isMet = met(c, at, failed);
    return {
      board: { badges: { app: `${name}: ${failed} fail`, mon: word(isMet) } },
      note: `Outage ${name}: ${failed} failed requests, objective ${word(isMet)}`,
    };
  };
  return [
    { board: { badges: { mon: `budget ${budget}` } }, note: `At ${spell(at)}%, up to ${budget} requests may fail` },
    outage('A', c.mustFit),
    outage('B', c.mustBreak),
    {
      board: { badges: { mon: `budget ${budget}` } },
      note: `A: ${word(met(c, at, c.mustFit))}, B: ${word(met(c, at, c.mustBreak))}. Asked: A met, B missed`,
    },
  ];
}

const askOf = (c) => `Set an objective that is met with ${c.mustFit} failed requests but missed with ${c.mustBreak}.`;

export function generate(seed, tag = 'error-budget-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  // b is the share outage B fails and low the lowest share that still covers A, both in hundredths of a percent.
  // b stays at 200 or less, so the dial's start (98.00) never breaks on B.
  let window;
  let mustFit;
  let mustBreak;
  if (level === 1) {
    const k = pick([1, 2, 4, 5, 10, 20, 40]);
    const b = 6 + int(195);
    const floor = Math.ceil((2 * b) / 3) + 1; // keeps B at most 1.5 times A
    const low = floor + int(b - floor);
    window = { daily: true, days: 28, perDay: 2500 * k };
    mustFit = 7 * (k * low - int(k));
    mustBreak = 7 * k * b;
  } else {
    const unit = pick([4, 10, 20, 50, 80, 100, 200, 300]); // requests in the window / 10,000
    const b = 4 + int(197);
    const low = b - 1 - int(Math.min(66, b - 2));
    window = { daily: false, days: 30, requests: unit * 10000 };
    mustFit = unit * low - (unit / 2) * int(2);
    mustBreak = unit * b;
  }
  const c = { ...window, mustFit, mustBreak };
  return { id: `error-budget-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(c), ...c };
}
