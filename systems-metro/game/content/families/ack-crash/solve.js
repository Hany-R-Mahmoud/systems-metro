const ASK = 'Put each message by how often its work gets done.';
const DIES = { never: 'never dies', before: 'dies before both', between: 'dies between', after: 'dies after both' };
const ORDERS = ['confirm-first', 'work-first'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const often = (m) => {
  if (m.dies !== 'between') return 'once';
  if (m.order === 'confirm-first') return 'never';
  return m.saves ? 'once' : 'twice';
};

export function solve(c) {
  const rules = c.messages.flatMap((m) => [m.order === 'confirm-first' ? 'K706' : 'K707', ...(m.saves ? ['K708'] : [])]);
  return {
    answer: Object.fromEntries(c.messages.map((m) => [m.id, often(m)])),
    rules: [...new Set(rules)].sort(),
  };
}

export function board(c) {
  const steps = (m) => {
    if (m.order === 'confirm-first') return 'confirm, then work';
    return m.saves ? 'work and save id, then confirm' : 'work, then confirm';
  };
  return {
    facts: c.messages.map((m) => ({ label: m.id, value: `${steps(m)}; ${DIES[m.dies]}` })),
    strips: [{
      label: 'In this game',
      items: [
        { label: 'Confirmed', sub: 'not sent again' },
        { label: 'Unconfirmed', sub: 'sent again' },
        { label: 'Second worker', sub: 'never dies' },
        ...(c.messages.some((m) => m.saves) ? [{ label: 'Saved id', sub: 'gets skipped' }] : []),
      ],
    }],
  };
}

export function generate(seed, tag = 'ack-crash', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const one = (order, dies, saves = false) => ({ order, dies, saves });
  const list = [one('confirm-first', 'between'), one('work-first', 'between')];
  if (level === 1) list.push(one('work-first', 'between', true));
  const count = level === 1 ? 6 : 4 + int(3);
  while (list.length < count) {
    const order = ORDERS[int(2)];
    list.push(one(order, Object.keys(DIES)[int(4)], level === 1 && order === 'work-first' && int(2) === 1));
  }
  for (let i = list.length - 1; i > 0; i--) {
    const j = int(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  const messages = list.map((m, i) => ({ id: `M${i + 1}`, ...m }));
  const c = { id: `ack-crash-seed-${seed}`, tag, rules: solve({ messages }).rules, ask: ASK, messages };
  return { ...c, board: board(c) };
}
