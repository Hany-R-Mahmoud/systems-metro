const ASK = 'Tap the server that gets each new request.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const fewest = (open) => {
  const low = Math.min(...Object.values(open));
  return Object.keys(open).filter((id) => open[id] === low);
};

export function solve(c) {
  const open = Object.fromEntries(c.servers.map((s) => [s.id, s.open]));
  const parts = [];
  for (const event of c.events) {
    if (event.close) {
      open[event.close] -= event.count;
    } else {
      const [id] = fewest(open);
      parts.push([id]);
      open[id] += 1;
    }
  }
  return { answer: { parts }, rules: ['K306', 'K307'], openAtEnd: open };
}

export function generate(seed, tag = 'least-conn', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  // Retry until no arrival meets a tie, something closes and more than one server is picked.
  for (;;) {
    const servers = [...(level ? 'abcd' : 'abc')].map((id) => ({ id, open: int(level ? 15 : 10) }));
    const open = Object.fromEntries(servers.map((s) => [s.id, s.open]));
    const events = [];
    const arrivals = [];
    const picked = new Set();
    let tie = false;
    let turned = false;
    for (let n = 1, total = level ? 6 : 3 + int(4); n <= total && !tie; n++) {
      const busy = Object.keys(open).filter((id) => open[id] > 0);
      if (busy.length && random() < 0.4) {
        const id = busy[int(busy.length)];
        const count = 1 + int(open[id]);
        const busiest = open[id] === Math.max(...Object.values(open));
        open[id] -= count;
        events.push({ close: id, count });
        if (busiest && fewest(open).join() === id) turned = true;
      }
      const low = fewest(open);
      tie = low.length > 1;
      open[low[0]] += 1;
      picked.add(low[0]);
      arrivals.push(`R${n}`);
      events.push({ arrive: `R${n}` });
    }
    if (tie || picked.size < 2 || events.length === arrivals.length) continue;
    if (level && (!turned || events.length < arrivals.length + 2)) continue;
    const board = {
      open: servers.map((s) => `${s.id.toUpperCase()} ${s.open}`).join(' · '),
      strip: events.map((e) => (e.close ? { label: `${e.close.toUpperCase()} closes`, sub: String(e.count) } : { label: e.arrive, sub: 'arrives' })),
      arrivals,
    };
    return { id: `least-conn-seed-${seed}`, tag, rules: ['K306', 'K307'], ask: ASK, servers, events, board };
  }
}
