const ASK = 'Set what the server holds after every copy arrives.';
const RULE = { get: 'K208', post: 'K209', put: 'K209', delete: 'K209', patch: 'K210' };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const gone = new Set();
  let added = 0;
  let stock = c.stockStart;
  for (const line of c.log) {
    if (line.op === 'post') added += line.times;
    // Deletes name notes that were there at the start; one removal however many copies.
    else if (line.op === 'delete' && line.note <= c.notesStart) gone.add(line.note);
    else if (line.op === 'put') stock = line.value;
    else if (line.op === 'patch') stock += line.add * line.times;
  }
  return {
    answer: { notes: c.notesStart + added - gone.size, stock },
    rules: [...new Set(c.log.map((line) => RULE[line.op]))].sort(),
  };
}

const shown = (line) => ({
  label: {
    post: 'POST /notes',
    get: 'GET /notes',
    delete: `DELETE /notes/${line.note}`,
    put: `PUT stock = ${line.value}`,
    patch: `PATCH stock ${line.add > 0 ? '+' : ''}${line.add}`,
  }[line.op],
  sub: `×${line.times}`,
});

export function generate(seed, tag = 'repeat-effect', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];

  for (;;) {
    const notesStart = 2 + int(5);
    const stockStart = 3 + int(10);
    const ops = level === 1 ? ['post', 'patch', 'delete', 'put'] : ['post', 'patch'];
    const length = level === 1 ? 6 + int(2) : 4 + int(3);
    while (ops.length < length) ops.push(pick(['post', 'delete', 'get', 'put', 'patch']));
    for (let i = ops.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [ops[i], ops[j]] = [ops[j], ops[i]];
    }
    const log = ops.map((op) => {
      const again = level === 1 && ['post', 'patch', 'delete'].includes(op);
      const line = { op, times: again ? 2 + int(3) : 1 + int(4) };
      if (op === 'delete') line.note = 1 + int(notesStart);
      if (op === 'put') line.value = 2 + int(12);
      if (op === 'patch') line.add = pick([-2, -1, 1, 2, 3]);
      return line;
    });
    const c = { id: `repeat-effect-seed-${seed}`, tag, ask: ASK, notesStart, stockStart, log };
    const { answer, rules } = solve(c);
    // A repeated POST or PATCH must be there, and stock stays above zero all the way.
    const repeated = log.some((l) => (l.op === 'post' || l.op === 'patch') && l.times > 1);
    let stock = stockStart;
    const low = log.some((l) => {
      if (l.op === 'put') stock = l.value;
      if (l.op === 'patch') stock += l.add * l.times;
      return stock < 1 || stock > 40;
    });
    if (!repeated || low || answer.notes < 1 || answer.notes > 20) continue;
    return { ...c, rules, board: { log: log.map(shown) } };
  }
}
