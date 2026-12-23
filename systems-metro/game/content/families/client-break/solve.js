const ASK = 'Tap each client this release breaks.';

const RULES = {
  'add-reply': ['K215'],
  'add-optional': ['K215'],
  'remove-reply': ['K216'],
  'rename-reply': ['K216'],
  'retype-reply': ['K217'],
  require: ['K215', 'K232'],
};
const NAMES = ['Web', 'Kiosk', 'Bot', 'Till', 'App', 'Watch'];
const RENAMES = { id: 'key', total: 'amount', status: 'state' };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const hit = (client) => c.changes.some(({ kind, field }) => {
    if (kind === 'require') return !client.sends.includes(field);
    return !kind.startsWith('add-') && client.reads.includes(field);
  });
  return {
    answer: c.clients.filter(hit).map((client) => client.id),
    rules: [...new Set(c.changes.flatMap((change) => RULES[change.kind]))].sort(),
  };
}

const onStrip = ({ kind, field, to }) => {
  const [word, sub] = {
    'remove-reply': ['remove', 'from reply'],
    'rename-reply': ['rename', `to ${to}`],
    'retype-reply': ['retype', 'new type'],
    require: ['require', 'from callers'],
    'add-reply': ['add', 'in reply'],
    'add-optional': ['add', 'optional, in request'],
  }[kind];
  return { label: `${word} ${field}`, sub };
};

export function generate(seed, tag = 'client-break', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  for (;;) {
    const clients = shuffle(NAMES).slice(0, (level === 1 ? 4 : 3) + int(2)).map((name) => ({
      id: name.toLowerCase(),
      name,
      sends: ['item', 'qty', ...['note', 'coupon'].filter(() => !int(3))],
      reads: shuffle(['id', 'total', 'status']).slice(0, 1 + int(2)).sort(),
    }));
    // Each change takes a field no other change in the release touches.
    const free = { reply: shuffle(['id', 'total', 'status']), ask: shuffle(['note', 'coupon']) };
    const wanted = level === 1 ? 3 : 2 + int(2);
    // level 1 always requires a field that some clients already send and some do not
    const must = level === 1 ? free.ask.pop() : null;
    if (must) {
      const have = clients.filter((client) => client.sends.includes(must)).length;
      if (!have || have === clients.length) continue;
    }
    const changes = must ? [{ kind: 'require', field: must }] : [];
    while (changes.length < wanted) {
      const kind = pick(Object.keys(RULES));
      if (changes.some((c) => c.kind === kind)) continue;
      let field;
      if (kind === 'add-reply') field = pick(['currency', 'tax', 'eta']);
      else if (kind === 'add-optional') field = pick(['gift', 'tip']);
      else if (kind === 'require') field = free.ask.pop();
      else field = free.reply.pop();
      changes.push(kind === 'rename-reply' ? { kind, field, to: RENAMES[field] } : { kind, field });
    }
    if (level === 1) changes.splice(0, 3, ...shuffle(changes));
    const c = { id: `client-break-seed-${seed}`, tag, ask: ASK, clients, changes };
    const { answer, rules } = solve(c);
    if (!answer.length || answer.length === clients.length) continue;
    const facts = [{ label: 'Every client sends', value: 'item, qty' }, ...clients.map((client) => ({
      label: client.name,
      value: `also sends ${client.sends.slice(2).join(' and ') || 'nothing'}; reads ${client.reads.join(', ')}`,
    }))];
    return { ...c, rules, board: { facts, changes: changes.map(onStrip) } };
  }
}
