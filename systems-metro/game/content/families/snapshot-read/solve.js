const ASK = "Set the value each of A's three reads returns.";

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  // The committed value as it stood at each of A's reads.
  const written = {};
  const seen = [];
  let value = c.start;
  for (const e of c.events) {
    if (e.do === 'write') written[e.who] = e.value;
    if (e.do === 'commit') value = written[e.who];
    if (e.do === 'read') seen.push(value);
  }
  const [r1, r2, r3] = c.level === 'repeatable-read' ? [seen[0], seen[0], seen[0]] : seen;
  return { answer: { r1, r2, r3 }, rules: ['K513'] };
}

const WORDS = { begin: 'begins', read: 'reads', write: 'writes', commit: 'commits', rollback: 'rolls back' };

export function boardOf(c) {
  return { labels: c.events.map((e) => `${e.who} ${WORDS[e.do]}${e.do === 'write' ? ` ${e.value}` : ''}`) };
}

export function generate(seed, tag = 'snapshot-read', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const values = [];
  while (values.length < 4) {
    const v = 10 + int(90);
    if (!values.includes(v)) values.push(v);
  }
  const [start, ...writes] = values;
  const writers = level ? ['B', 'C', 'D'] : ['B', 'C'];
  const isRead = (e) => e.do === 'read';
  let events;
  let fits;
  do {
    const changes = writers.flatMap((who, i) => [
      { who, do: 'write', value: writes[i] },
      { who, do: random() < (level ? 0.34 : 0.25) ? 'rollback' : 'commit' },
    ]);
    events = [];
    let reads = 3;
    let next = 0;
    while (reads || next < changes.length) {
      if (random() * (reads + changes.length - next) < reads) {
        events.push({ who: 'A', do: 'read' });
        reads -= 1;
      } else events.push(changes[next++]);
    }
    events.unshift({ who: 'A', do: 'begin' });
    const first = events.findIndex(isRead);
    const last = events.findLastIndex(isRead);
    const early = events.slice(0, first).some((e) => e.do === 'commit');
    const between = events.slice(first, last).some((e) => e.do === 'commit');
    // A read comes last, so nothing on the strip is idle.
    fits = last === events.length - 1
      && (level ? early && between && changes.filter((e) => e.do === 'rollback').length === 1 : early || between);
  } while (!fits);
  const c = {
    id: `snapshot-read-seed-${seed}`, tag, rules: ['K513'], ask: ASK,
    level: random() < 0.5 ? 'read-committed' : 'repeatable-read', start, events,
  };
  return { ...c, board: boardOf(c) };
}
