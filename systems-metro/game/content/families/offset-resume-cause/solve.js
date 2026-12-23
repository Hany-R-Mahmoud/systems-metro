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
  return { from, skipped: from > x, redone: again.length, paid: again.find((r) => r.kind === 'pay')?.n };
}

// The two trays of the answer, or null when it isn't one.
function listsOf(c, answer) {
  const lists = answer?.parts;
  const ids = c.records.map(idOf);
  const valid = Array.isArray(lists) && lists.length === 2
    && lists.every((l) => Array.isArray(l) && new Set(l).size === l.length && l.every((id) => ids.includes(id)));
  return valid ? lists : null;
}

// What every crash point costs under these commits.
function study(c, [before, after]) {
  const runs = c.records.map((r) => crashAt(c, before, after, r.n));
  const lostAt = runs.findIndex((r) => r.skipped);
  const payAt = runs.findIndex((r) => r.paid !== undefined);
  const redone = Math.max(...runs.map((r) => r.redone));
  const commits = before.length + after.length;
  const skipped = lostAt >= 0;
  const payAgain = payAt >= 0;
  const correct = commits <= c.limits.saves && !skipped && !payAgain && redone <= c.goal.redo;
  return { runs, lostAt, payAt, redone, commits, skipped, payAgain, correct };
}

export function judge(c, answer) {
  const lists = listsOf(c, answer);
  if (!lists) return { correct: false };
  const { runs, lostAt, payAt, redone, commits, skipped, payAgain, correct } = study(c, lists);
  if (commits > c.limits.saves) return { correct: false, notes: [`${commits} commits chosen, at most ${c.limits.saves} in all.`] };
  const lost = c.records[lostAt]?.n;
  const paid = runs[payAt]?.paid;
  let worst = 'No crash loses a message or reruns a pay message.';
  if (skipped && payAgain) worst = `A crash can lose message ${lost}, and a crash can rerun pay message ${paid}.`;
  else if (skipped) worst = `A crash during message ${lost} loses it.`;
  else if (payAgain) worst = `A crash can rerun pay message ${paid}.`;
  const notes = [worst, `Worst crash reruns ${redone} done ${redone === 1 ? 'message' : 'messages'}, at most ${c.goal.redo} allowed.`];
  return { correct, skipped, payAgain, redone, notes };
}

// One run with the crash that hurts this answer most: the work before it, the restart, what runs again.
export function replay(c, answer) {
  const lists = listsOf(c, answer) ?? [[], []];
  const s = study(c, lists);
  let x = s.lostAt;
  if (x < 0) x = s.payAt;
  if (x < 0) x = s.runs.findIndex((r) => r.redone === s.redone);
  const n = c.records[x].n;
  const { from, skipped } = s.runs[x];
  const span = (p, q) => (p === q ? `${p}` : `${p} to ${q}`);

  // Before the crash: one stretch of work per commit.
  let offset = c.saved;
  let start = c.saved;
  const stretches = [];
  c.records.slice(0, x).forEach((r, i) => {
    const commit = lists.some((l) => l.includes(idOf(r)));
    if (commit) offset = r.n + 1;
    if (!commit && i < x - 1) return;
    stretches.push({ at: i, start, end: r.n, commit, offset });
    start = r.n + 1;
  });
  while (stretches.length > 9) stretches.splice(0, 2, { ...stretches[1], start: stretches[0].start });
  const badges = (consumer, at) => ({ consumer, offsets: `offset ${at}` });
  const frames = stretches.map((p) => ({
    at: p.at,
    board: { token: 'consumer', badges: badges(`did ${p.end}`, p.offset) },
    note: `Done: ${span(p.start, p.end)}. ${p.commit ? 'Committed offset:' : 'No commit: offset stays'} ${p.offset}`,
  }));

  frames.push({ at: x, board: { token: 'consumer', off: ['consumer'], badges: badges('crashed', from) }, note: from > n ? `Offset ${from} committed, then a crash during ${n}` : `Crash during ${n}. A new consumer starts at offset ${from}` });
  if (skipped) frames.push({ at: x, board: { token: 'log', off: [], badges: badges(`starts ${from}`, from) }, note: `A new consumer starts at ${from}: ${n} is never done` });
  const again = c.records.map((r, at) => ({ ...r, at })).filter((r) => r.n >= from && r.n < n);
  const room = 13 - frames.length; // one frame stays for the verdict
  const single = again.length > room ? room - 1 : again.length;
  for (const r of again.slice(0, single)) {
    frames.push({ at: r.at, board: { token: 'consumer', off: [], badges: badges(`reruns ${r.n}`, from) },
      note: r.kind === 'pay' ? `${r.n} runs again, and it is a pay message` : `${r.n} was done: it runs again` });
  }
  const rest = again.slice(single);
  if (rest.length) {
    frames.push({ at: rest.at(-1).at, board: { token: 'consumer', off: [], badges: badges(`reruns ${rest.at(-1).n}`, from) },
      note: `${span(rest[0].n, rest.at(-1).n)} run again${rest.some((r) => r.kind === 'pay') ? ', a pay message too' : ''}` });
  }

  // A right answer: the crash that would rerun each pay message if its commit were missing.
  if (s.correct) {
    c.records.slice(0, -1).forEach((r, at) => {
      if (r.kind !== 'pay') return;
      const next = r.n + 1;
      frames.push({ at, board: { token: 'consumer', off: [], badges: badges(`starts ${next}`, next) },
        note: at + 1 === x ? `So pay ${r.n} is safe: the new consumer starts at ${next}`
          : `Or a crash just after pay ${r.n}: a new consumer starts at ${next}` });
    });
  }

  const lost = c.records[s.lostAt]?.n;
  const paid = s.runs[s.payAt]?.paid;
  let verdict = `Nothing lost, no pay rerun, done ones rerun: ${s.redone}`;
  if (s.commits > c.limits.saves) verdict = `${s.commits} commits in all, at most ${c.limits.saves} allowed`;
  else if (s.skipped && s.payAgain) verdict = `A crash can lose ${lost}, another can rerun pay ${paid}`;
  else if (s.skipped) verdict = `A crash during ${lost} loses it`;
  else if (s.payAgain) verdict = `A crash can rerun pay message ${paid}`;
  else if (s.redone > c.goal.redo) verdict = `${s.redone} done ones run again, at most ${c.goal.redo} allowed`;
  frames.push({ board: { off: [], marks: { offsets: s.correct ? 'right' : 'wrong' } }, note: verdict });
  return frames;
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
  const payText = `number${pay.size > 1 ? 's' : ''} ${[...pay].sort((a, b) => a - b).join(' and ')}`;
  const ask = `At most ${saves} commits in all: a crash must lose nothing, rerun no pay message, and at most ${d} done one${d > 1 ? 's' : ''}.`;
  return { id: `offset-resume-cause-seed-${seed}`, tag, rules: RULES, ask, saved, records, payText, goal: { redo: d }, limits: { saves } };
}
