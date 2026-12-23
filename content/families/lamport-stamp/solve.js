const ASK = 'Set the Lamport number of each event.';
const PROCS = ['Dam', 'Mill', 'Pier'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Numbers each event and, for each receive, says whether the receiver was ahead (1), level (0) or behind (-1).
function run(c) {
  const last = { ...c.start };
  const carried = {};
  const answer = {};
  const seen = [];
  for (const e of c.events) {
    if (e.gets) seen.push(Math.sign(last[e.proc] - carried[e.gets]));
    const number = Math.max(last[e.proc], e.gets ? carried[e.gets] : 0) + 1;
    if (e.sends) carried[e.sends] = number;
    last[e.proc] = answer[e.id] = number;
  }
  return { answer, seen };
}

export function solve(c) {
  return { answer: run(c).answer, rule: 'K804' };
}

export function board(c) {
  const label = (e, i) => `${i + 1} ${e.proc} ${e.sends ? `sends ${e.sends}` : e.gets ? `gets ${e.gets}` : 'does a step'}`;
  return {
    facts: PROCS.map((p) => ({ label: `${p} last used`, value: String(c.start[p]) })),
    events: c.events.map((e, i) => ({ id: e.id, label: label(e, i) })),
  };
}

function draw(int, level) {
  const total = level === 1 ? 6 : 4 + int(3);
  const messages = level === 1 || total === 6 ? 3 : 2;
  const free = Array.from({ length: total }, (_, i) => i);
  const events = free.map((i) => ({ id: `e${i + 1}`, proc: PROCS[int(3)] }));
  for (let m = 1; m <= messages; m++) {
    const [a, b] = [0, 1].map(() => free.splice(int(free.length), 1)[0]).sort((x, y) => x - y);
    events[a].sends = `m${m}`;
    events[b].gets = `m${m}`;
    events[b].proc = PROCS[(PROCS.indexOf(events[a].proc) + 1 + int(2)) % 3];
  }
  // Messages are named in the order they are sent.
  const names = Object.fromEntries(events.filter((e) => e.sends).map((e, i) => [e.sends, `m${i + 1}`]));
  for (const e of events) {
    if (e.sends) e.sends = names[e.sends];
    if (e.gets) e.gets = names[e.gets];
  }
  const start = Object.fromEntries(PROCS.map((p) => [p, int(level === 1 ? 8 : 13)]));
  return { start, events };
}

export function generate(seed, tag = 'lamport-stamp', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let drawn = draw(int, level);
  // Level 1 needs one receiver ahead, one level and one behind; a few percent of draws do.
  for (let tries = 0; level === 1 && new Set(run(drawn).seen).size < 3; tries++) {
    if (tries === 5000) throw new Error(`lamport-stamp: no level 1 case for seed ${seed}`);
    drawn = draw(int, level);
  }
  const c = { id: `lamport-stamp-seed-${seed}`, tag, rules: ['K803', 'K804'], ask: ASK, ...drawn };
  return { ...c, board: board(c) };
}
