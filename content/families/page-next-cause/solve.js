// Cause step of rule K212: add or delete rows so that offset paging repeats or skips a row.
const BELIEF = 'A new row on top makes page 2 skip a row, and a deleted row makes it repeat one.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const tiles = (c) => ['new1', 'new2', ...c.list.map((row) => `r${row}`)];
const valid = (c, marks) => Array.isArray(marks) && marks.length <= c.changes
  && new Set(marks).size === marks.length && marks.every((m) => tiles(c).includes(m));

// The list when page 2 is asked for: new rows on top, deleted rows gone.
const listAfter = (c, marks) => {
  const added = marks.filter((m) => m.startsWith('new')).map((_, i, all) => c.list[0] + all.length - i);
  return [...added, ...c.list.filter((row) => !marks.includes(`r${row}`))];
};
const page2 = (c, list) => list.slice(c.pageSize, 2 * c.pageSize);

function reached(c, marks) {
  const list = listAfter(c, marks);
  const { kind, row } = c.goal;
  const seen = c.list.indexOf(row) < c.pageSize;
  if (kind === 'repeat') return seen && page2(c, list).includes(row);
  const at = list.indexOf(row);
  return !seen && at >= 0 && at < c.pageSize;
}

// Every choice of up to c.changes tiles, fewest first.
function choices(c) {
  const ids = tiles(c);
  const all = [[]];
  for (let i = 0; i < all.length; i++) {
    if (all[i].length === c.changes) continue;
    for (const id of ids.slice(ids.indexOf(all[i].at(-1)) + 1)) all.push([...all[i], id]);
  }
  return all;
}

export function solve(c) {
  const right = choices(c).filter((marks) => reached(c, marks));
  const at = c.list.indexOf(c.goal.row);
  // the belief: delete to get a repeat, add to get a skip
  const belief = c.goal.kind === 'repeat'
    ? c.list.filter((row) => row !== c.goal.row).slice(0, c.pageSize - at).map((row) => `r${row}`)
    : tiles(c).slice(0, at - c.pageSize + 1);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: belief },
    // no change, and every change used
    extremes: [[], tiles(c).slice(0, c.changes)],
    rule: 'K212',
  };
}

export const accepts = (c) => solve(c).accepts;

// Where the named row is once the changes are made.
function place(c, marks) {
  const { kind, row } = c.goal;
  const at = listAfter(c, marks).indexOf(row);
  if (at < 0) return `Row ${row} is deleted`;
  if (at >= 2 * c.pageSize) return `Row ${row} is below page 2`;
  if (at >= c.pageSize) return `Row ${row} is on page 2${kind === 'repeat' ? ' again' : ''}`;
  return `Row ${row} is ${kind === 'skip' ? 'now on page 1, which you already read' : 'still on page 1'}`;
}

export function judge(c, answer) {
  if (!valid(c, answer)) return { correct: false };
  const correct = reached(c, answer);
  const page = page2(c, listAfter(c, answer));
  const { kind, row } = c.goal;
  const [verb, verbs] = kind === 'skip' ? ['miss', 'misses'] : ['repeat', 'repeats'];
  const goal = `${place(c, answer)}: page 2 ${correct ? `${verbs} it, as asked` : `does not ${verb} it`}.`;
  const shown = page.length ? `Page 2 shows ${page.length === 1 ? 'row' : 'rows'} ${page.join(', ')}.` : 'Page 2 is empty.';
  return { correct, page, notes: [goal, shown] };
}

export function replay(c, answer) {
  const marks = valid(c, answer) ? answer : [];
  const frame = (used, note) => ({ holds: page2(c, listAfter(c, used)).map(String), note });
  return [
    frame([], 'Page 2 if nothing changes'),
    ...marks.map((mark, i) => frame(marks.slice(0, i + 1),
      mark.startsWith('new') ? 'A row is added on top' : `Row ${mark.slice(1)} is deleted`)),
    frame(marks, place(c, marks)),
  ];
}

export function generate(seed, tag = 'page-next-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pageSize = level === 1 ? 3 : 2 + int(2);
  const length = level === 1 ? 7 + int(2) : 2 * pageSize + int(9 - 2 * pageSize);
  let next = 30 + int(60);
  const list = Array.from({ length }, () => (next -= int(4) ? 1 : 2));
  // shift: how far the row has to move. Level 1: two places, and both changes are needed.
  const shift = level === 1 ? 2 : 1 + int(2);
  const changes = level === 1 ? 2 : shift + int(3 - shift);
  const kind = int(2) ? 'repeat' : 'skip';
  const row = list[kind === 'repeat' ? pageSize - shift : pageSize + shift - 1];
  const many = `Make up to ${changes} change${changes > 1 ? 's' : ''} so that page 2`;
  const ask = kind === 'repeat' ? `${many} repeats row ${row}.` : `${many} misses row ${row}, which stays in the list.`;
  const means = kind === 'repeat' ? 'Repeats: on page 1, then on page 2 again' : 'Misses: page 2 starts below the row';
  return { id: `page-next-cause-seed-${seed}`, tag, rules: ['K212'], ask, pageSize, list, changes, goal: { kind, row }, means };
}
