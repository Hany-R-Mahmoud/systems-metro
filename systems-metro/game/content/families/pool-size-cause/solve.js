// Cause step of rules K915 to K917: split the slots so a slow dependency cannot take another's share.
const BELIEF = 'The slow dependency should get enough slots to keep up even on its slow day.';
const RULES = ['K915', 'K916', 'K917'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Whole numbers up to the last division, so an exact product is never rounded up.
const slots = (c, rate, ms) => Math.ceil((rate * ms * (100 + c.spare)) / 100000);
const needs = (c) => ({ pay: slots(c, c.pay.rate, c.pay.ms), search: slots(c, c.search.rate, c.search.ms) });

export function judge(c, answer) {
  const { pay, search } = answer ?? {};
  if (![pay, search].every((x) => Number.isInteger(x) && x >= 0 && x <= c.total)) return { correct: false };
  const need = needs(c);
  const payHolds = pay >= need.pay;
  const searchHolds = search >= need.search;
  const fits = pay + search <= c.total;
  // The outcome only: the slots a pool needs would be the answer.
  const size = (holds) => (holds ? 'big enough' : 'too small');
  const notes = [
    `Pay pool: ${size(payHolds)} for its load. Search pool: ${size(searchHolds)} for its load.`,
    `${pay + search} slots used, ${c.total} to share.`,
  ];
  return { correct: payHolds && searchHolds && fits, payHolds, searchHolds, fits, notes };
}

export function solve(c) {
  const need = needs(c);
  const right = [];
  for (let pay = need.pay; pay <= c.total - need.search; pay++) {
    for (let search = need.search; search <= c.total - pay; search++) right.push({ pay, search });
  }
  const slowDay = Math.min(c.total, slots(c, c.pay.rate, c.pay.slowMs));
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { pay: slowDay, search: c.total - slowDay } },
    extremes: [{ pay: 0, search: 0 }, { pay: c.total, search: c.total }],
    rule: 'K917',
  };
}

export const accepts = (c) => solve(c).accepts;

export function generate(seed, tag = 'pool-size-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const spare = level === 1 ? [20, 25, 50][int(3)] : 0;
  // A load of 3 to 10 slots before spare: rate times a whole tenth of a second, then a step of 50 ms.
  const load = () => {
    const rate = 5 * (2 + int(7));
    const ms = 50 * Math.ceil((20 * (3 + int(8))) / rate);
    return { rate, ms };
  };
  const pay = load();
  const search = load();
  const least = slots({ spare }, pay.rate, pay.ms) + slots({ spare }, search.rate, search.ms);
  // At most 8 spare slots, so every right split can be listed; 11 slots keep them under a third of all.
  const total = level === 1 ? least + int(2) : Math.max(11, least + int(9));
  // On its slow day Pay alone would want at least every slot.
  const slowMs = 500 * (Math.ceil((2 * total) / pay.rate) + int(3));
  const ask = `Split up to ${total} slots so each kind holds its normal load, whatever the other does.`;
  return {
    id: `pool-size-cause-seed-${seed}`, tag, rules: RULES, ask, total, spare,
    pay: { ...pay, slowMs }, search,
  };
}
