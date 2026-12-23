// Cause step of rules K706, K707 and K715: choose when the offset is saved so a crash costs little.
const BELIEF = 'Saving before a record is worked on is the safe way to keep it from running twice.';
const RULES = ['K706', 'K707', 'K715'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const idOf = (r) => `r${r.n}`;

// The crash is during record x: where does the restart begin, and what does that cost?
function crashAt(c, before, after, x) {
  const stored = c.records.filter((r) => (before.includes(idOf(r)) && r.n <= x) || (after.includes(idOf(r)) && r.n < x));
  const from = Math.max(c.saved, ...stored.map((r) => r.n + 1));
  const again = c.records.filter((r) => r.n >= from && r.n < x);
  return { skipped: from > x, redone: again.length, paid: again.find((r) => r.kind === 'pay')?.n };
}

export function judge(c, answer) {
  const lists = answer?.parts;
  const ids = c.records.map(idOf);
  const valid = Array.isArray(lists) && lists.length === 2
    && lists.every((l) => Array.isArray(l) && new Set(l).size === l.length && l.every((id) => ids.includes(id)));
  if (!valid) return { correct: false };
  const saves = lists[0].length + lists[1].length;
  if (saves > c.limits.saves) return { correct: false, notes: [`${saves} saves chosen, at most ${c.limits.saves} allowed.`] };
  const runs = c.records.map((r) => crashAt(c, lists[0], lists[1], r.n));
  const skipped = runs.some((r) => r.skipped);
  const paid = runs.find((r) => r.paid !== undefined)?.paid;
  const payAgain = paid !== undefined;
  const redone = Math.max(...runs.map((r) => r.redone));
  const lost = c.records[runs.findIndex((r) => r.skipped)]?.n;
  let worst = 'No crash skips a record or reruns a pay record.';
  if (skipped && payAgain) worst = `A crash can skip record ${lost}, and a crash can rerun pay record ${paid}.`;
  else if (skipped) worst = `A crash during record ${lost} skips it.`;
  else if (payAgain) worst = `A crash can rerun pay record ${paid}.`;
  const notes = [worst, `Worst crash reruns ${redone} done ${redone === 1 ? 'record' : 'records'}, at most ${c.goal.redo} allowed.`];
  return { correct: !skipped && !payAgain && redone <= c.goal.redo, skipped, payAgain, redone, notes };
}

// Lists of up to `max` ids, in record order.
function subsets(ids, max, from = 0) {
  const all = [[]];
  if (!max) return all;
  for (let i = from; i < ids.length; i++) for (const rest of subsets(ids, max - 1, i + 1)) all.push([ids[i], ...rest]);
  return all;
}

export function solve(c) {
  const ids = c.records.map(idOf);
  // A save before the work skips that record when the crash hits it, so only the second tray can be used.
  const right = subsets(ids, c.limits.saves).map((after) => ({ parts: [[], after] })).filter((a) => judge(c, a).correct);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { parts: [right[0].parts[1], []] } },
    extremes: [{ parts: [[], []] }, { parts: [[], ids.slice(0, c.limits.saves)] }],
    rule: 'K715',
  };
}

export const accepts = (c) => solve(c).accepts;

export function generate(seed, tag = 'offset-resume-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const d = int(1, level === 1 ? 3 : 2);
  // At least 2d + 3 records, so one save is never enough.
  const count = level === 1 ? int(9, 11) : int(7, 8);
  const saved = int(2, 40);
  const pay = new Set();
  while (pay.size < (level === 1 ? 2 : 1)) pay.add(saved + int(0, count - 2));
  const records = Array.from({ length: count }, (_, i) => ({ n: saved + i, kind: pay.has(saved + i) ? 'pay' : 'job' }));
  // Fewest saves: after every pay record, and otherwise as late as the reruns allow.
  let from = saved;
  let fewest = 0;
  for (const r of records.slice(0, -1)) {
    if (r.kind === 'pay' || r.n + 1 - from > d) {
      from = r.n + 1;
      fewest++;
    }
  }
  const saves = fewest + (level === 1 ? 0 : 1);
  const payText = [...pay].sort((a, b) => a - b).join(' and ');
  const ask = `Choose at most ${saves} saves: a crash must skip nothing, rerun no pay record, and rerun at most ${d} done one${d > 1 ? 's' : ''}.`;
  return { id: `offset-resume-cause-seed-${seed}`, tag, rules: RULES, ask, saved, records, payText, goal: { redo: d }, limits: { saves } };
}
