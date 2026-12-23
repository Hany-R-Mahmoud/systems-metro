const ASK = 'Walk each request from the client to where it ends.';
const RULES = ['K919', 'K920'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const parts = c.requests.map(({ down, marked }) => {
    const group = marked < c.size ? 'main' : 'stby';
    const dead = group === 'main' && down === c.size;
    return dead ? ['client', 'router', group] : ['client', 'router', group, 'router', 'client'];
  });
  return { answer: { parts }, rules: RULES };
}

// A request's moment as the board names it; down and marked differ only when all just died.
const label = (size, { down, marked }) => (down === marked ? `${marked} of ${size} marked down` : `${down} died, unmarked`);

export function generate(seed, tag = 'failover-path', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const k = int(i + 1);
      [list[i], list[k]] = [list[k], list[i]];
    }
    return list;
  };
  const size = level ? 3 + int(2) : 2 + int(3);
  const seen = (down) => ({ down, marked: down });
  const all = seen(size);
  const unmarked = { down: size, marked: 0 };
  const main = shuffle(Array.from({ length: size }, (_, down) => seen(down)));
  let states;
  if (level) {
    const oneLeft = seen(size - 1);
    const rest = shuffle([...main.filter((s) => s.down !== size - 1), all]);
    states = [oneLeft, unmarked, ...rest.slice(0, 1 + int(3))];
  } else {
    const first = int(2) ? all : unmarked;
    const rest = shuffle([...main.slice(1), first === all ? unmarked : all]);
    states = [first, main[0], ...rest.slice(0, 1 + int(Math.min(3, rest.length)))];
  }
  const requests = shuffle(states).map((s) => ({ ...s, label: label(size, s) }));
  return { id: `failover-path-seed-${seed}`, tag, rules: RULES, ask: ASK, size, requests };
}
