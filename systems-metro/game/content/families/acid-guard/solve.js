const ASK = 'Which property is protecting the data in each case?';
const RULE = { a: 'K506', c: 'K507', i: 'K508', d: 'K509' };

// [bin, label, text]; the first and fourth are the ones with a crash or a lost connection.
export const POOL = [
  ['a', 'Bank transfer', 'The server dies after the debit, before commit. After restart the debit is gone.'],
  ['a', 'Trip booking', 'A trip transaction adds a flight, then fails before commit. The flight row is gone.'],
  ['a', 'Price update', 'The job stops at row 500 of 900, before commit. No price has changed.'],
  ['a', 'New account', 'The connection drops between two inserts, before commit. Neither row is kept.'],
  ['c', 'Stock count', 'A declared rule bars stock below 0, so a sale leaving -1 is not committed.'],
  ['c', 'Seat number', 'A declared rule allows one booking per seat. A second one for seat 12 fails.'],
  ['c', 'Order owner', 'Every order must name a real customer. An order for a missing one fails.'],
  ['c', 'Exam mark', 'The column must stay between 0 and 100. A mark of 140 is not accepted.'],
  ['i', 'Half transfer', "Before a transfer commits, another session's report sees both old balances."],
  ['i', 'Draft prices', 'Halfway through new prices, shoppers see none of them until the commit.'],
  ['i', 'Seat hold', 'A booking is written, not committed. Another session does not list it yet.'],
  ['i', 'Payroll run', 'Half the salaries are changed, not committed. Others still read the old ones.'],
  ['d', 'Paid order', 'Commit succeeds, then the power fails. The order is still there afterwards.'],
  ['d', 'Saved marks', 'Marks were committed, then the server crashed. All are present after restart.'],
  ['d', 'Signed contract', 'Commit returned, the machine rebooted, and the signature row is still there.'],
  ['d', 'Deposit', 'A deposit was committed just before a restart. It is still on record.'],
];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const binOf = (text) => POOL.find((p) => p[2] === text)[0];
const rulesOf = (bins) => [...new Set(bins.map((b) => RULE[b]))].sort();

export function solve(c) {
  const answer = Object.fromEntries(c.items.map((item) => [item.id, binOf(item.text)]));
  return { answer, rules: rulesOf(Object.values(answer)) };
}

export function generate(seed, tag = 'acid-guard', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const take = (list) => list.splice(int(list.length), 1)[0];
  let chosen;
  do {
    const rest = [...POOL];
    const count = level ? 6 : 4 + int(3);
    chosen = [];
    if (level) {
      for (const group of [[POOL[0], POOL[3]], POOL.filter((p) => p[0] === 'c'), POOL.filter((p) => p[0] === 'd')]) {
        const one = group[int(group.length)];
        chosen.push(...rest.splice(rest.indexOf(one), 1));
      }
    }
    while (chosen.length < count) chosen.push(take(rest));
  } while (new Set(chosen.map((p) => p[0])).size < 3);
  const items = [];
  while (chosen.length) {
    const [, label, text] = take(chosen);
    items.push({ id: `t${items.length + 1}`, label, text });
  }
  return { id: `acid-guard-seed-${seed}`, tag, rules: rulesOf(items.map((item) => binOf(item.text))), ask: ASK, items };
}
