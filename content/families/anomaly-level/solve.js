const ASK = 'By the SQL standard, give each job the weakest level that is enough.';
const RULE = { ru: 'K510', rc: 'K510', rr: 'K511', se: 'K512' };

// [bin, label, text]; the last two are the two-writer jobs.
export const POOL = [
  ['ru', 'Rough counter', 'A live dashboard figure. Uncommitted or changing values are all acceptable.'],
  ['ru', 'Load watcher', "Watches an import's progress. Unfinished or shifting rows do no harm."],
  ['rc', 'Refund screen', 'Must never act on a balance another session wrote and may still roll back.'],
  ['rc', 'Price tag', 'Must not quote a price that is written but not yet committed.'],
  ['rc', 'Stock alert', 'Must not raise an alert from a quantity its writer has not committed.'],
  ['rr', 'Account balance', 'Reads one account row twice. Both reads must give the same balance.'],
  ['rr', 'Grade slip', "Looks up one student's mark twice. It must not change between the two."],
  ['rr', 'Fee check', 'Reads the same fee row at the start and the end. The values must match.'],
  ['se', 'Shift roster', 'Lists who is on call, then lists again. No new matching row may appear.'],
  ['se', 'Overdue list', 'Runs one search for overdue bills twice. The set of rows must not change.'],
  ['se', 'Room search', "Searches Monday's bookings twice. No extra booking may turn up."],
  ['se', 'Harbour berths', 'Two clerks count free berths, then each books one. The result must fit a one-by-one run.'],
  ['se', 'Shared budget', 'Two buyers check the funds, then spend. It must end as if they took turns.'],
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

export function generate(seed, tag = 'anomaly-level', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const take = (list) => list.splice(int(list.length), 1)[0];
  let chosen;
  do {
    const rest = [...POOL];
    const count = 4 + int(3);
    chosen = [];
    if (level) {
      for (const group of [POOL.filter((p) => p[0] === 'rr'), POOL.slice(8, 11), POOL.slice(11)]) {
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
  return { id: `anomaly-level-seed-${seed}`, tag, rules: rulesOf(items.map((item) => binOf(item.text))), ask: ASK, items };
}
