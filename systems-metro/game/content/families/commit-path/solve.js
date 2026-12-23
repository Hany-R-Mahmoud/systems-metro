const ASK = 'Walk the write until the client hears OK. Visit only what the leader waits for.';
const FOLLOWERS = ['f1', 'f2', 'f3'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rulesOf = (c) => (c.mode === 'async' ? ['K605'] : ['K606', 'K607']);

export function solve(c) {
  const follower = c.mode === 'async' ? null : c.priority.find((f) => !c.down.includes(f));
  const answer = follower ? ['client', 'leader', follower, 'leader', 'client'] : ['client', 'leader', 'client'];
  return { answer, rules: rulesOf(c), follower };
}

export function board(c) {
  const name = (f) => f.toUpperCase();
  return {
    priority: c.priority.map(name).join(', then '),
    down: c.down.map(name).join(' and ') || 'none',
    tags: Object.fromEntries(c.down.map((f) => [f, 'down'])),
  };
}

export function generate(seed, tag = 'commit-path', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const mode = level === 1 || int(4) ? 'sync' : 'async';
  const priority = shuffle([...FOLLOWERS]);
  const down = (level === 1
    ? priority.slice(0, 1 + int(2))
    : shuffle([...FOLLOWERS]).slice(0, int(3))).sort();
  const c = { id: `commit-path-seed-${seed}`, tag, rules: rulesOf({ mode }), ask: ASK, mode, priority, down };
  return { ...c, board: board(c) };
}
