// The cause step of docs/template-views.md section 9, as a fixture: the real family is lead D's.
function run(capacity, reads) {
  let held = [];
  return reads.map((key) => {
    const again = held.includes(key);
    held = [...held.filter((k) => k !== key), key];
    const out = held.length > capacity ? held.shift() : null;
    return { key, again, out, holds: [...held] };
  });
}

const added = (answer) => answer?.parts?.[0] ?? [];

export function judge(c, answer) {
  const reads = added(answer);
  const steps = run(c.capacity, [...c.before, ...reads, ...c.after]);
  return { correct: reads.length <= c.add && steps[c.before.length + reads.length].out === c.target };
}

export function accepts(c) {
  const keys = [...new Set(c.before)];
  let lists = [[]];
  const all = [[]];
  for (let n = 0; n < c.add; n += 1) {
    lists = lists.flatMap((list) => keys.map((k) => [...list, k]));
    all.push(...lists);
  }
  return all.map((list) => ({ parts: [list] })).filter((answer) => judge(c, answer).correct);
}

export function replay(c, answer) {
  const reads = added(answer);
  return run(c.capacity, [...c.before, ...reads, ...c.after]).map((s, i) => {
    // the strip keeps the player's places, used or not
    const at = i < c.before.length + reads.length ? i : i + c.add - reads.length;
    const what = s.again ? `${s.key} is read again` : s.out ? `${s.key} is new: ${s.out} leaves` : `${s.key} is new: it is loaded`;
    return { at, holds: s.holds, note: what };
  });
}
