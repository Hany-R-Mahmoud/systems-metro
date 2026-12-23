// Cause step of rules K807 to K809: add one message that orders two events and leaves a third apart.
const BELIEF = 'A message passes on only what its sender did itself, not what the sender had heard.';
const RULES = ['K807', 'K808', 'K809'];
const NAMES = ['Dam', 'Mill', 'Pier'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const tick = (e) => e.at[0];
const gauge = (e) => e.at[1];

// Each event's counts, taken in tick order: every message arrives at a later tick than it left.
function vectors(events, messages) {
  const counts = {};
  const latest = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const e of [...events].sort((x, y) => tick(x) - tick(y))) {
    const v = [...latest[gauge(e)]];
    v[gauge(e)]++;
    for (const [from, to] of messages) if (to === e.id) counts[from].forEach((n, i) => { v[i] = Math.max(v[i], n); });
    counts[e.id] = latest[gauge(e)] = v;
  }
  return counts;
}

const before = (a, b) => a.every((n, i) => n <= b[i]) && a.some((n, i) => n < b[i]);
const linked = (v, a, b) => before(v[a], v[b]) || before(v[b], v[a]);
const sent = (c) => c.messages.map((m) => [m.from, m.to]);

function goalMet(c, v) {
  const [a, b] = c.goal.order;
  return linked(v, a, b) && !linked(v, c.goal.apart, a) && !linked(v, c.goal.apart, b);
}

// Events the new message may use: not yet in a message and not named in the goal.
function open(c) {
  const used = new Set([...sent(c).flat(), ...c.goal.order, c.goal.apart]);
  return c.events.filter((e) => !used.has(e.id));
}

// Every message the rules on the board allow.
function options(c) {
  const free = open(c);
  return free.flatMap((s) => free.filter((r) => gauge(r) !== gauge(s) && tick(r) > tick(s)).map((r) => [s.id, r.id]));
}

const nameIn = (c, id) => c.events.find((e) => e.id === id).label;

// How the three named events stand to each other.
function notesOf(c, v) {
  const name = (id) => nameIn(c, id);
  const { order: [a, b], apart } = c.goal;
  const tied = [a, b].filter((id) => linked(v, apart, id));
  return [
    `${name(a)} and ${name(b)} are ${linked(v, a, b) ? 'linked' : 'concurrent'}.`,
    tied.length ? `${name(apart)} is linked to ${tied.map(name).join(' and ')}.` : `${name(apart)} is concurrent with both.`,
  ];
}

export function judge(c, answer) {
  if (Array.isArray(answer) && !answer.length) return { correct: false, notes: notesOf(c, vectors(c.events, sent(c))) };
  if (!Array.isArray(answer) || answer.length !== 1 || !Array.isArray(answer[0])) return { correct: false };
  const [from, to] = answer[0];
  if (!options(c).some(([s, r]) => s === from && r === to)) {
    const known = [from, to].every((id) => c.events.some((e) => e.id === id));
    return { correct: false, allowed: false, ...(known && { notes: ['That message is not allowed here.'] }) };
  }
  const v = vectors(c.events, [...sent(c), [from, to]]);
  return { correct: goalMet(c, v), allowed: true, ordered: linked(v, ...c.goal.order), notes: notesOf(c, v) };
}

// The new message, each vector it raises in tick order, then how the three named events stand.
export function replay(c, answer) {
  const message = Array.isArray(answer) && answer.length === 1 && Array.isArray(answer[0]) ? answer[0] : null;
  const result = judge(c, answer);
  if (message && !result.allowed) {
    const marks = Object.fromEntries(message.filter((id) => c.events.some((e) => e.id === id)).map((id) => [id, 'wrong']));
    return [{ board: { marks }, note: 'That message is not allowed here' }];
  }
  const name = (id) => nameIn(c, id);
  const old = vectors(c.events, sent(c));
  const v = message ? vectors(c.events, [...sent(c), message]) : old;
  const show = (x) => `[${x.join(',')}]`;
  const badges = {};
  const frames = [];
  if (message) {
    const [from, to] = message;
    badges[from] = show(v[from]);
    frames.push({ board: { token: from, badges: { ...badges } }, note: `${name(from)} sends ${show(v[from])} to ${name(to)}` });
  } else {
    frames.push({ board: { badges: {} }, note: 'No message added: every vector stays' });
  }
  for (const e of [...c.events].sort((x, y) => tick(x) - tick(y))) {
    if (show(v[e.id]) === show(old[e.id])) continue;
    badges[e.id] = show(v[e.id]);
    frames.push({ board: { token: e.id, badges: { ...badges } }, note: `${e.label}: ${show(old[e.id])} becomes ${show(v[e.id])}` });
  }
  const { order: [a, b], apart } = c.goal;
  const marks = {};
  const compare = (x, y) => {
    const [first, second] = before(v[y], v[x]) ? [y, x] : [x, y];
    badges[x] = show(v[x]);
    badges[y] = show(v[y]);
    return linked(v, x, y) ? `${name(first)} ${show(v[first])} happened before ${name(second)} ${show(v[second])}`
      : `${name(x)} ${show(v[x])} and ${name(y)} ${show(v[y])}: concurrent`;
  };
  const add = (note) => frames.push({ board: { token: null, badges: { ...badges }, marks: { ...marks } }, note });
  let note = compare(a, b);
  marks[a] = marks[b] = linked(v, a, b) ? 'right' : 'wrong';
  add(note);
  // The third event gets its tick only once it has been held against both.
  for (const other of [a, b]) {
    note = compare(apart, other);
    if (linked(v, apart, other)) marks[apart] = 'wrong';
    else if (other === b) marks[apart] ??= 'right';
    add(note);
  }
  let verdict = `${name(a)}, ${name(b)} linked; ${name(apart)} concurrent`;
  if (!linked(v, a, b)) verdict = `${name(a)} and ${name(b)} are still concurrent`;
  else if (marks[apart] === 'wrong') verdict = `${name(apart)} is no longer concurrent with both`;
  frames.push({ board: { marks: { ...marks, ...(!result.correct && !Object.values(marks).includes('wrong') && { [apart]: 'wrong' }) } }, note: verdict });
  return frames;
}

// Under the belief, a message tells the receiver about the sender's own gauge and nothing else.
function believed(c, messages) {
  const byId = Object.fromEntries(c.events.map((e) => [e.id, e]));
  const reaches = (x, y) => (gauge(byId[x]) === gauge(byId[y]) ? tick(byId[x]) < tick(byId[y]) : messages.some(([s, r]) =>
    gauge(byId[s]) === gauge(byId[x]) && gauge(byId[r]) === gauge(byId[y]) && tick(byId[s]) >= tick(byId[x]) && tick(byId[r]) <= tick(byId[y])));
  const tied = (x, y) => reaches(x, y) || reaches(y, x);
  const [a, b] = c.goal.order;
  return tied(a, b) && !tied(c.goal.apart, a) && !tied(c.goal.apart, b);
}

const beliefLink = (c) => options(c).find((m) => believed(c, [...sent(c), m]) && !judge(c, [m]).correct);

export function solve(c) {
  const right = options(c).filter((m) => judge(c, [m]).correct).map((m) => [m]);
  // the longest message there is room for
  const free = open(c).sort((x, y) => tick(x) - tick(y) || gauge(x) - gauge(y));
  const last = free.filter((e) => gauge(e) !== gauge(free[0])).at(-1);
  const wrong = beliefLink(c);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: wrong ? [wrong] : [] },
    extremes: [[], [[free[0].id, last.id]]],
    rule: 'K807',
  };
}

export const accepts = (c) => solve(c).accepts;

function build(ticks, messages, [a, b, apart], seed, tag) {
  const events = ticks.flatMap((list, row) => list.map((t) => ({ id: `${NAMES[row].toLowerCase()}-t${t}`, label: `${NAMES[row]} t${t}`, at: [t - 1, row] })));
  const v = vectors(events, messages);
  for (const e of events) e.vector = `[${v[e.id].join(',')}]`;
  const name = (id) => events.find((e) => e.id === id).label;
  const ask = `Add one message: ${name(a)} happens before ${name(b)}, or after it; ${name(apart)} stays concurrent with both.`;
  return { id: `vector-order-cause-seed-${seed}`, tag, rules: RULES, ask, events, messages: messages.map(([from, to]) => ({ from, to })), goal: { order: [a, b], apart }, limits: { messages: 1 } };
}

// Built to order, not searched for. X gets a message with the third gauge's news between its two
// free events; Y is the gauge of the later event. Half the cases run the same story backwards in time.
export function generate(seed, tag = 'vector-order-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const rows = [0, 1, 2];
  const x = rows.splice(int(3), 1)[0];
  const y = rows.splice(int(2), 1)[0];
  const z = rows[0];
  // At level 1 the second event of Y is too early to be reached, so one message is left.
  const early = level === 1 ? 1 + int(2) : 1 + int(4);
  // The third gauge's event sends at tick 1 (shape 0) or 2 (shape 1), or comes just before the sender (2).
  const shape = level === 1 ? 1 : int(3);
  const apart = shape === 1 ? 2 : 1;
  const sender = shape === 0 ? 1 : 2;
  let other = shape === 0 ? 2 + int(5) : [1, 3, 4, 5, 6][int(5)];
  if (shape === 2) other = 2;
  if (level === 1) other = 1;
  const back = int(2) === 1;
  const at = (t) => (back ? 7 - t : t);
  const id = (row, t) => `${NAMES[row].toLowerCase()}-t${at(t)}`;
  const link = (from, fromTick, to, toTick) => (back ? [id(to, toTick), id(from, fromTick)] : [id(from, fromTick), id(to, toTick)]);
  const ticks = [];
  ticks[x] = [1, 2, 3, 4];
  ticks[y] = [early, 5, 6];
  ticks[z] = [apart, other];
  const messages = [link(z, sender, x, 3)];
  // A second message that changes nothing in the goal.
  if (level === 1) messages.push(link(z, 1, y, 6));
  const named = [id(x, 1), id(y, 6), id(z, apart)];
  return build(ticks.map((list) => list.map(at).sort()), messages, named, seed, tag);
}
