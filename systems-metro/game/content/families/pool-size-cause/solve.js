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

function verdict(c, pay, search) {
  const need = needs(c);
  return { payHolds: pay >= need.pay, searchHolds: search >= need.search, fits: pay + search <= c.total };
}

export function judge(c, answer) {
  const { pay, search } = answer ?? {};
  if (![pay, search].every((x) => Number.isInteger(x) && x >= 0 && x <= c.total)) return { correct: false };
  const { payHolds, searchHolds, fits } = verdict(c, pay, search);
  // The outcome only: the slots a pool needs would be the answer.
  const size = (holds) => (holds ? 'big enough' : 'too small');
  const notes = [
    `Pay pool: ${size(payHolds)} for its normal load. Search pool: ${size(searchHolds)} for its normal load.`,
    `${pay + search} slots given to the two pools, ${c.total} to share.`,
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

// Calls busy at once, before spare.
const busy = (rate, ms) => (rate * ms) / 1000;
const slotCount = (n) => `${n} ${n === 1 ? 'slot' : 'slots'}`;

export function replay(c, answer) {
  const given = (n) => (Number.isInteger(n) && n >= 0 ? n : 0);
  const pay = given(answer?.pay);
  const search = given(answer?.search);
  const need = needs(c);
  const { payHolds, searchHolds, fits } = verdict(c, pay, search);
  const filled = (id, wanted, size) => ({
    badges: { [id]: `${Math.min(wanted, size)} of ${size} busy` },
    load: { [id]: size ? wanted / size : 2 },
  });
  const normal = (id, name, size) => {
    const wanted = busy(c[id].rate, c[id].ms);
    const how = size < wanted ? 'calls refused'
      : size < need[id] ? `short of ${c.spare}% spare`
        : c.spare ? 'spare fits too' : 'it holds';
    return { board: { token: id, ...filled(id, wanted, size) }, note: `${name} normally: ${wanted} busy, ${slotCount(size)}: ${how}` };
  };
  const slow = busy(c.pay.rate, c.pay.slowMs);
  const last = !fits ? `${pay + search} slots given, only ${c.total} to share`
    : !payHolds && !searchHolds ? 'Both pools are too small for their normal load'
      : !payHolds ? 'Pay pool is too small for its normal load'
        : !searchHolds ? 'Search pool is too small for its normal load'
          : 'Both pools hold their normal load: it works';
  const mark = (holds) => (holds ? 'right' : 'wrong');
  return [
    {
      board: { badges: { pay: slotCount(pay), search: slotCount(search) }, load: { pay: 0, search: 0 } },
      note: `Your pools: ${pay} + ${search} slots, ${c.total} to share`,
    },
    normal('pay', 'Pay', pay),
    normal('search', 'Search', search),
    { board: { token: 'pay', ...filled('pay', slow, pay) }, note: `Pay turns slow, ${c.pay.slowMs} ms a call: ${slow} slots wanted` },
    {
      board: { token: 'pay' },
      note: !pay ? 'Pay pool has no slots: every Pay call is refused'
        : slow > pay ? `Pay pool is full at ${pay}: more Pay calls are refused` : 'Pay pool still has a free slot',
    },
    {
      board: { token: 'search', ...filled('search', busy(c.search.rate, c.search.ms), search) },
      note: searchHolds ? `Search keeps its own ${slotCount(search)}: it still holds`
        : !search ? 'Search pool has no slots: every Search call is refused'
          : `Search has only its own ${slotCount(search)}: not enough`,
    },
    // Over the total the fault is the split, not a pool: no pool gets a mark, the note says it.
    { board: { marks: fits ? { pay: mark(payHolds), search: mark(searchHolds) } : {} }, note: last },
  ];
}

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
  const ask = `Split up to ${total} slots so the Pay and Search pools hold their normal load, whatever the other does.`;
  return {
    id: `pool-size-cause-seed-${seed}`, tag, rules: RULES, ask, total, spare,
    pay: { ...pay, slowMs }, search,
  };
}
