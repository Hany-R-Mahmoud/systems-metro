// Cause step of rules K718 and K719: set the prefetch limit so the receiver neither overflows nor starves.
const BELIEF = 'The limit only has to cover the messages that one confirmation frees.';
const RULES = ['K718', 'K719'];
const ASK = 'Set the limit: the buffer never overflows and the receiver never idles while messages wait.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const num = (id) => Number(id.slice(1));

// One step for the first push and one per finished message, up to the first failure.
function run(c, limit) {
  const total = c.messages.length;
  let held = [];
  let next = 1;
  let freed = 0; // the most one confirmation freed
  let most = 0; // the fullest the buffer got, in MB
  const steps = [];
  const fill = () => {
    while (held.length < limit && next <= total) held.push(next++);
    const used = held.reduce((sum, m) => sum + c.messages[m - 1].size, 0);
    most = Math.max(most, used);
    return used;
  };
  const step = (more) => steps.push({ holds: held.map((m) => `M${m}`), ...more });
  let used = fill();
  step({ used });
  for (let worked = 1; most <= c.goal.room && worked <= total; worked++) {
    if (worked >= next) return { steps: [...steps, { holds: held.map((m) => `M${m}`), idle: worked }], freed, idle: true, most };
    let at;
    c.confirms.forEach(({ after, id, what }, i) => {
      if (after !== worked || most > c.goal.room) return;
      const before = held.length;
      held = held.filter((m) => (what === 'and earlier' ? m > num(id) : m !== num(id)));
      freed = Math.max(freed, before - held.length);
      used = fill();
      at = i;
    });
    step({ worked, at, used });
  }
  return { steps, freed, idle: false, most };
}

export function judge(c, answer) {
  const limit = answer?.limit;
  if (!Number.isInteger(limit) || limit < 1 || limit > c.limits.max) return { correct: false };
  const { idle, most, steps } = run(c, limit);
  const overflow = most > c.goal.room;
  let notes = [`The buffer never overflows: at most ${most} of ${c.goal.room} MB.`, 'The receiver never idles while messages wait.'];
  if (overflow) notes = [`The buffer overflows: ${most} MB in room for ${c.goal.room} MB.`];
  else if (idle) {
    notes = [`The receiver idles while M${steps.at(-1).idle} still waits.`,
      `Up to then the buffer held at most ${most} of ${c.goal.room} MB.`];
  }
  return { correct: !idle && !overflow, idle, overflow, notes };
}

export function solve(c) {
  const right = Array.from({ length: c.limits.max }, (_, i) => ({ limit: i + 1 })).filter((a) => judge(c, a).correct);
  return {
    answer: right[0],
    accepts: right,
    // Under the largest limit every message is held at once, so each confirmation frees all it can.
    belief: { text: BELIEF, answer: { limit: run({ ...c, goal: { room: Infinity } }, c.limits.max).freed } },
    extremes: [{ limit: 1 }, { limit: c.limits.max }],
    rule: 'K718',
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const limit = Math.min(Math.max(Math.trunc(answer?.limit) || 1, 1), c.limits.max);
  return run(c, limit).steps.map(({ holds, worked, at, used, idle }, i) => {
    let note = worked ? `M${worked} done: buffer at ${used} MB` : `First push: buffer at ${used} MB`;
    if (used > c.goal.room) note = `Overflow: ${used} MB in room for ${c.goal.room} MB`;
    if (idle) note = `Idle: nothing to work, M${idle} still waits`;
    return { ...(at === undefined ? {} : { at }), ...(i ? {} : { room: limit }), holds, note };
  });
}

export function generate(seed, tag = 'prefetch-window-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  // A pair confirmed together, then messages held back while later ones are confirmed one by one.
  const pair = level === 1 ? int(2, 3) : 2;
  const back = level === 1 ? int(3, 4) : int(2, 3);
  const singles = int(1, 2);
  const release = pair + back + singles + 1;
  const total = Math.min(level === 1 ? 12 : 10, Math.max(release, level === 1 ? 10 : 8) + int(0, 2));
  const together = random() < 0.5;
  const one = (after, m) => ({ after, id: `M${m}`, what: 'only' });
  const confirms = [{ after: pair, id: `M${pair}`, what: 'and earlier' }];
  for (let m = pair + back + 1; m < release; m++) confirms.push(one(m, m));
  if (together) confirms.push({ after: release, id: `M${pair + back}`, what: 'and earlier' });
  else for (let m = pair + 1; m <= pair + back; m++) confirms.push(one(release, m));
  for (let m = release; m <= total; m++) confirms.push(one(m, m));
  const messages = Array.from({ length: total }, (_, i) => ({ id: `M${i + 1}`, size: int(1, 2) }));
  messages[int(0, total - 1)].size = 3;
  const c = { id: `prefetch-window-cause-seed-${seed}`, tag, rules: RULES, ask: ASK, messages, confirms, goal: { room: 0 }, limits: { max: 12 } };
  const need = back + 1;
  const spare = level === 1 ? 0 : int(0, 1);
  c.goal.room = run({ ...c, goal: { room: Infinity } }, need + spare).most;
  // Small sizes can leave many limits right; equal sizes leave only one.
  if (solve(c).accepts.length > 4) {
    for (const m of messages) m.size = 1;
    c.goal.room = need;
  }
  return c;
}
