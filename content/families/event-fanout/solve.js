const ASK = 'For each service, follow the event as far as its copy gets.';
const KINDS = ['paid', 'shipped', 'cancelled'];
const NAMES = ['Mail', 'Stock', 'Audit', 'Stats', 'Ship', 'Bill'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wants = (event, sub) => sub.takes === null || sub.takes.includes(event);

export function solve(c) {
  const used = new Set(['K1216']);
  const paths = c.subs.map((sub) => {
    if (!wants(c.event, sub)) {
      used.add('K1217');
      return ['pub', 'topic'];
    }
    const taker = sub.instances.find((i) => i.up);
    if (!taker) {
      used.add('K1219');
      return ['pub', 'topic', `q-${sub.id}`];
    }
    if (sub.instances.length > 1) used.add('K1218');
    return ['pub', 'topic', `q-${sub.id}`, taker.id];
  });
  return { answer: { parts: paths }, rules: [...used].sort() };
}

function board(subs) {
  const nodes = [{ id: 'pub', piece: 'service', label: 'Orders' }, { id: 'topic', piece: 'queue', label: 'Topic' }];
  const links = [{ from: 'pub', to: 'topic', oneWay: true, dashed: true }];
  const down = [];
  for (const sub of subs) {
    const q = `q-${sub.id}`;
    nodes.push({ id: q, piece: 'queue', label: `${sub.name} sub`, tag: sub.takes === null ? 'all' : sub.takes[0].replace('cancelled', 'cancel') });
    links.push({ from: 'topic', to: q, oneWay: true, dashed: true });
    sub.instances.forEach((inst, n) => {
      const label = sub.instances.length === 1 ? sub.name : `${sub.name} ${'AB'[n]}`;
      nodes.push({ id: inst.id, piece: 'worker', label });
      links.push({ from: q, to: inst.id, oneWay: true, dashed: true });
      if (!inst.up) down.push(label);
    });
  }
  return { nodes, links, down: down.join(', ') || 'none' };
}

export function generate(seed, tag = 'event-fanout', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffled = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const event = KINDS[int(3)];
  const other = () => [shuffled(KINDS.filter((k) => k !== event))[0]];
  const match = () => (int(2) ? null : [event]);
  const names = shuffled(NAMES).slice(0, 3);
  // Level 1: one subscription filters the event out, one is down, one has two instances.
  const roles = level === 1 ? shuffled(['filtered', 'down', 'pair']) : null;
  const pairAt = roles ? roles.indexOf('pair') : int(4) - 1;
  let subs;
  do {
    subs = names.map((name, i) => {
      const id = name.toLowerCase();
      const role = roles?.[i];
      let takes = int(3) === 0 ? other() : match();
      if (role) takes = role === 'filtered' ? other() : match();
      let up = [random() < 0.7];
      if (role === 'down') up = [false];
      if (role === 'filtered') up = [random() < 0.7];
      if (i === pairAt) up = shuffled([false, role === 'pair' ? true : random() < 0.7]);
      const instances = up.map((u, n) => ({ id: up.length === 1 ? id : `${id}-${'ab'[n]}`, up: u }));
      return { id, name, takes, instances };
    });
  } while (!subs.some((s) => wants(event, s)));
  return {
    id: `event-fanout-seed-${seed}`, tag, rules: ['K1216', 'K1217', 'K1218', 'K1219'], ask: ASK,
    event, subs, board: board(subs), note: 'Filters, instances and services that are down.',
  };
}
