const ASK = 'Tap every job the worker ends up doing.';
const FULL = { 'drop-oldest': 'oldest is thrown out', 'refuse-new': 'new job is turned away' };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const jobsOf = (c) => c.events.filter((e) => e !== 'down' && e !== 'up');

export function solve(c) {
  const lost = new Set();
  const line = [];
  let down = false;
  let overflow = false;
  for (const e of c.events) {
    if (e === 'down') down = true;
    else if (e === 'up') {
      down = false;
      line.length = 0;
    } else if (down) {
      if (c.path === 'direct') lost.add(e);
      else {
        line.push(e);
        if (line.length > c.limit) {
          overflow = true;
          lost.add(c.full === 'drop-oldest' ? line.shift() : line.pop());
        }
      }
    }
  }
  return {
    answer: jobsOf(c).filter((j) => !lost.has(j)),
    never: jobsOf(c).filter((j) => lost.has(j)),
    rule: overflow ? (c.full === 'refuse-new' ? 'K726' : 'K703') : 'K701',
  };
}

export function board(c) {
  const up = { label: 'Worker up', value: 'does each job at once' };
  const facts = c.path === 'queue'
    ? [
      { label: 'Jobs go', value: 'through a queue' },
      { label: 'Queue holds', value: `${c.limit} waiting` },
      { label: 'When full', value: FULL[c.full] },
      up,
      { label: 'Worker back', value: 'clears the line at once' },
    ]
    : [
      { label: 'Jobs go', value: 'straight to the worker' },
      { label: 'Queue holds', value: 'no queue' },
      { label: 'A failed send', value: 'is never sent again' },
      up,
    ];
  const item = (e) => {
    if (e === 'down') return { label: 'Stops', sub: 'worker' };
    if (e === 'up') return { label: 'Back', sub: 'worker' };
    return { label: e, sub: 'sent' };
  };
  return {
    facts,
    strips: [{ label: 'What happens, in order', items: c.events.map(item) }],
    jobs: jobsOf(c).map((j) => ({ id: j, label: j })),
  };
}

export function generate(seed, tag = 'queue-outage', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const path = level === 1 || int(10) < 7 ? 'queue' : 'direct';
  const limit = path === 'direct' ? null : 1 + int(level === 1 ? 2 : 3);
  const full = path === 'direct' ? null : Object.keys(FULL)[int(2)];
  let events;
  let s;
  do {
    const n = level === 1 ? 6 + int(3) : 4 + int(5);
    // Cut points are job counts: the worker stops after cut[0] jobs, is back after cut[1], and so on.
    const cuts = new Set();
    while (cuts.size < (level === 1 ? 4 : 2)) cuts.add(int(n + 1));
    const at = [...cuts].sort((a, b) => a - b);
    events = [];
    for (let i = 0; i <= n; i++) {
      const cut = at.indexOf(i);
      if (i > 0) events.push(`J${i}`);
      if (cut >= 0) events.push(cut % 2 === 0 ? 'down' : 'up');
    }
    s = solve({ path, limit, full, events });
  } while ((level === 1 && s.rule === 'K701') || (path === 'direct' && (!s.never.length || !s.answer.length)));
  const c = { id: `queue-outage-seed-${seed}`, tag, rules: [s.rule], ask: ASK, path, events, limit, full };
  return { ...c, board: board(c) };
}
