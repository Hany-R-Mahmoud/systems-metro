const ASK = 'Drop each outcome into its status class.';

const POOL = {
  s2: ['Order is saved', 'Profile sent back', 'Deleted, no body', 'Job queued, later'],
  s3: ['Page has new home', 'Use your own copy', 'Go get it at /r/9', 'Use /tmp this time'],
  s4: ['Body is not JSON', 'Login is missing', 'No such item', 'Too many requests', 'Method not allowed'],
  s5: ['Code crashes', 'Down for repairs', 'Upstream silent', 'Not built yet'],
};
const CLASS = new Map(Object.entries(POOL).flatMap(([bin, texts]) => texts.map((t) => [t, bin])));

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = Object.fromEntries(c.items.map((item) => [item.id, CLASS.get(item.text)]));
  const bins = Object.values(answer);
  const rules = ['K205'];
  if (bins.some((b) => b === 's2' || b === 's3')) rules.push('K206');
  if (bins.some((b) => b === 's4' || b === 's5')) rules.push('K207');
  return { answer, rules };
}

export function generate(seed, tag = 'status-class', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  // level 1: the three easy-to-misplace outcomes, a 2xx one, and four more
  const one = level === 1
    ? ['Use your own copy', 'Too many requests', 'Not built yet', POOL.s2[int(POOL.s2.length)]]
    : Object.values(POOL).map((texts) => texts[int(texts.length)]);
  const rest = shuffle([...CLASS.keys()].filter((t) => !one.includes(t))).slice(0, level === 1 ? 4 : 1 + int(4));
  const items = shuffle([...one, ...rest]).map((text, i) => ({ id: `i${i + 1}`, text }));
  const c = { id: `status-class-seed-${seed}`, tag, ask: ASK, items };
  return { ...c, rules: solve(c).rules };
}
