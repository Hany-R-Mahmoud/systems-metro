const ASK = 'Set how many items have been sent and how many wait at the source.';
const ASK_OWED = 'Set how many were sent, how many wait at the source, and how many asked for are not yet sent.';
const LABELS = [['sent', 'Sent so far'], ['held', 'Waiting at source'], ['owed', 'Asked, not yet sent']];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const total = (kind) => c.events.filter((e) => e.kind === kind).reduce((sum, e) => sum + e.n, 0);
  const asked = total('ask');
  const ready = total('ready');
  const sent = Math.min(asked, ready);
  const values = { sent, held: ready - sent, owed: asked - sent };
  return { answer: Object.fromEntries(c.dials.map((d) => [d.id, values[d.id]])), rules: ['K716', 'K717'] };
}

// What a player would get who lets each ask replace the one before.
function replaced(events) {
  let sent = 0;
  let waiting = 0;
  let owed = 0;
  for (const e of events) {
    if (e.kind === 'ask') owed = e.n;
    else waiting += e.n;
    const now = Math.min(owed, waiting);
    sent += now;
    owed -= now;
    waiting -= now;
  }
  return sent;
}

export function generate(seed, tag = 'demand-credit', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  let events;
  let c;
  do {
    events = Array.from({ length: level ? int(8, 12) : int(5, 8) }, () => ({ kind: random() < 0.5 ? 'ask' : 'ready', n: int(1, 6) }));
    c = { events, dials: LABELS.slice(0, level ? 3 : 2).map(([id, label]) => ({ id, label })) };
  } while (!events.some((e) => e.kind === 'ready') || replaced(events) === solve({ events, dials: [{ id: 'sent' }] }).answer.sent);
  // Every answer is smaller than all the numbers added together, so no dial starts on it.
  const start = events.reduce((sum, e) => sum + e.n, 0);
  const dials = c.dials.map((d) => ({ ...d, start }));
  return { id: `demand-credit-seed-${seed}`, tag, rules: ['K716', 'K717'], ask: level ? ASK_OWED : ASK, events, dials };
}
