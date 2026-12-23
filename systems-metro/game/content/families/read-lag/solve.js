const ASK = 'Set the free lockers each store shows at the read.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  let writeSeats = c.start;
  let readSeats = c.start;
  const refusedAtS = [];
  for (const { atS, delta } of c.changes) {
    if (atS > c.readAtS) continue;
    if (writeSeats + delta < 0) {
      refusedAtS.push(atS);
      continue;
    }
    writeSeats += delta;
    if (atS + c.lagS <= c.readAtS) readSeats += delta;
  }
  return { answer: { writeSeats, readSeats }, rules: ['K1221', 'K1222'], refusedAtS };
}

export function generate(seed, tag = 'read-lag', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let c;
  let solved;
  // The stores must differ. Level 1: a change is refused. No change is made at the read second itself.
  do {
    const start = level === 1 ? 3 + int(6) : 5 + int(21);
    let atS = 0;
    const changes = Array.from({ length: 3 + int(3) }, () => {
      atS += 1 + int(3);
      return { atS, delta: random() < 0.7 ? -(1 + int(level === 1 ? 8 : 6)) : 1 + int(3) };
    });
    const lagS = 2 + int(5);
    const readAtS = changes[0].atS + 1 + int(atS + lagS - changes[0].atS);
    c = { start, lagS, changes, readAtS };
    solved = solve(c);
  } while (c.changes.some((x) => x.atS === c.readAtS)
    || solved.answer.writeSeats === solved.answer.readSeats
    || Math.min(solved.answer.writeSeats, solved.answer.readSeats) < 1
    || Math.max(solved.answer.writeSeats, solved.answer.readSeats) > 40
    || (level === 1 && solved.refusedAtS.length === 0));
  const lines = c.changes.map((x) => `${x.atS} s: ${x.delta < 0 ? 'book' : 'free'} ${Math.abs(x.delta)}`);
  return {
    id: `read-lag-seed-${seed}`, tag, rules: ['K1221', 'K1222'], ask: ASK, ...c,
    board: { start: { writeSeats: 0, readSeats: 0 }, lines },
    note: level === 1 ? 'What a refused change does to the two stores.' : 'Changes around the time of the read.',
  };
}
