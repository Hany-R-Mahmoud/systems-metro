// Cause step of rules K7, K8, K923 and K928: set the copies per stage for a target within a budget.
const BELIEF = 'The weakest stage sets the availability, so only that stage needs copies.';
const RULES = ['K7', 'K8', 'K928', 'K923'];
const MOST = 4;
const VALUES = ['0.9', '0.95', '0.98', '0.99', '0.995', '0.999'];
const TARGETS = ['0.98', '0.99', '0.995', '0.998', '0.999', '0.9995', '0.9999'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A decimal below 1 as [numerator, number of decimal places], both exact.
function parse(text) {
  const [whole, fraction = ''] = text.split('.');
  return [BigInt(whole + fraction), fraction.length];
}

// The product over the stages of 1 - (chance a copy is down)^copies, exact as [numerator, places].
function total(c, copies) {
  let num = 1n;
  let places = 0;
  c.stages.forEach((stage, i) => {
    const [n, p] = parse(stage.availability);
    num *= 10n ** BigInt(p * copies[i]) - (10n ** BigInt(p) - n) ** BigInt(copies[i]);
    places += p * copies[i];
  });
  return [num, places];
}

function meets(c, copies) {
  const [num, places] = total(c, copies);
  const [target, targetPlaces] = parse(c.target);
  return num * 10n ** BigInt(targetPlaces) >= target * 10n ** BigInt(places);
}

// Cut, never rounded, after 7 places: no target is longer, so the shown value compares like the exact one.
function shown(c, copies) {
  const [num, places] = total(c, copies);
  const digits = num.toString().padStart(places + 1, '0');
  const fraction = digits.slice(digits.length - places).replace(/0+$/, '');
  const short = fraction.length > 7 ? `${fraction.slice(0, 7)}...` : fraction;
  return digits.slice(0, digits.length - places) + (short && `.${short}`);
}

const cost = (c, copies) => copies.reduce((sum, n, i) => sum + n * c.stages[i].price, 0);
const named = (copies) => Object.fromEntries(copies.map((n, i) => [`s${i + 1}`, n]));
const every = (c) => c.stages.reduce((all) => all.flatMap((a) => Array.from({ length: MOST + 1 }, (_, n) => [...a, n])), [[]]);

export function judge(c, answer) {
  const copies = c.stages.map((_, i) => answer?.[`s${i + 1}`]);
  if (!copies.every((n) => Number.isInteger(n) && n >= 0 && n <= MOST)) return { correct: false };
  const reaches = meets(c, copies);
  const affordable = cost(c, copies) <= c.budget;
  const notes = [
    `System availability ${shown(c, copies)}, target ${c.target} or better.`,
    `Cost ${cost(c, copies)}, budget ${c.budget} at most.`,
  ];
  return { correct: reaches && affordable, reaches, affordable, notes };
}

// Copies only on the weakest stage, as many as the budget and the dial allow.
function weakestOnly(c) {
  const values = c.stages.map((s) => Number(s.availability));
  const weakest = values.indexOf(Math.min(...values));
  const { price } = c.stages[weakest];
  const others = cost(c, c.stages.map(() => 1)) - price;
  const n = Math.min(MOST, Math.floor((c.budget - others) / price));
  return c.stages.map((_, i) => (i === weakest ? n : 1));
}

export function solve(c) {
  const right = every(c).filter((copies) => cost(c, copies) <= c.budget && meets(c, copies)).map(named);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: named(weakestOnly(c)) },
    extremes: [named(c.stages.map(() => 0)), named(c.stages.map(() => MOST))],
    rule: 'K7',
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const copies = c.stages.map((_, i) => {
    const n = answer?.[`s${i + 1}`];
    return Number.isInteger(n) && n >= 0 && n <= MOST ? n : 0;
  });
  const ids = copies.map((_, i) => `stage-${i + 1}`);
  const reaches = meets(c, copies);
  const spent = cost(c, copies);
  const affordable = spent <= c.budget;
  const frames = c.stages.map((stage, i) => {
    const n = copies[i];
    const up = shown({ stages: [stage] }, [n]);
    return {
      board: {
        token: ids[i], counts: { [ids[i]]: n }, badges: { [ids[i]]: `up ${up}` },
        off: ids.slice(0, i + 1).filter((_, k) => !copies[k]),
      },
      note: n ? `Stage ${stage.availability}, ${n} ${n === 1 ? 'copy' : 'copies'}: up ${up}`
        : `Stage ${stage.availability} has no copy: up 0`,
    };
  });
  const whole = shown(c, copies);
  const last = reaches && affordable ? `Cost ${spent} within ${c.budget}, target met: design passes`
    : reaches ? `Cost ${spent} is over the budget ${c.budget}: design fails`
      : affordable ? `Cost ${spent} fits ${c.budget}, but the target is missed`
        : `Cost ${spent} over ${c.budget} and target missed: it fails`;
  frames.push(
    { board: { token: null }, note: `Multiplied, as copies fail independently: ${whole}` },
    { board: { token: null }, note: reaches ? `Target ${c.target} is met` : `That is below the target ${c.target}` },
    { board: { marks: Object.fromEntries(ids.map((id) => [id, reaches && affordable ? 'right' : 'wrong'])) }, note: last },
  );
  return frames;
}

const askFor = (target, budget) => `Set the copies per stage to meet the target ${target} within the budget of ${budget}.`;

export function generate(seed, tag = 'availability-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  const made = (stages, target, budget) => ({
    id: `availability-cause-seed-${seed}`, tag, rules: RULES, ask: askFor(target, budget), stages, target, budget,
  });
  for (let attempt = 0; attempt < 500; attempt++) {
    const values = [...VALUES];
    const stages = Array.from({ length: hard ? 3 : 2 + int(2) }, () => ({
      availability: values.splice(int(values.length), 1)[0], price: 1 + int(9),
    }));
    const target = TARGETS[int(TARGETS.length)];
    const c = { stages, target };
    const reaching = every(c).filter((copies) => meets(c, copies));
    if (!reaching.length) continue;
    const cheapest = Math.min(...reaching.map((copies) => cost(c, copies)));
    const budget = hard ? cheapest : cheapest + int(5);
    // Copying the weakest stage alone must fall short, and the biggest design must be too dear.
    if (meets(c, weakestOnly({ ...c, budget })) || budget >= cost(c, stages.map(() => MOST))) continue;
    const right = reaching.filter((copies) => cost(c, copies) <= budget).length;
    if (right > 50 || right * 3 > (MOST + 1) ** stages.length) continue;
    return made(stages, target, budget);
  }
  return made([{ availability: '0.99', price: 4 }, { availability: '0.95', price: 3 }, { availability: '0.999', price: 6 }], '0.995', hard ? 20 : 24);
}
