const ASK = 'Move each message through every hand-out and return until it comes to rest.';
const ALWAYS = 99;

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const parts = c.parts.map(({ fails }) => [
    'queue',
    ...Array(Math.min(fails, c.tries)).fill(['worker', 'queue']).flat(),
    ...(fails < c.tries ? ['worker', 'done'] : ['dlq']),
  ]);
  return { answer: { parts }, rules: ['K720', 'K721'] };
}

const says = (fails) => {
  if (fails === 0) return 'works at once';
  if (fails === ALWAYS) return 'fails every time';
  return `fails ${fails} time${fails > 1 ? 's' : ''}, then works`;
};

export function generate(seed, tag = 'dead-letter', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const tries = level ? 2 : int(2, 4);
  const one = () => (random() < 0.2 ? ALWAYS : int(0, tries + 1));
  let fails;
  if (level) {
    // Both sides of the limit, plus one more, in any order.
    fails = [tries - 1, tries, [0, 3, ALWAYS][int(0, 2)]];
    for (let i = fails.length - 1; i > 0; i--) {
      const j = int(0, i);
      [fails[i], fails[j]] = [fails[j], fails[i]];
    }
  } else {
    do fails = [one(), one()];
    while (!fails.some((f) => f > 0));
  }
  const parts = fails.map((f, i) => ({ label: `Message ${'ABC'[i]}`, fails: f, says: says(f) }));
  return { id: `dead-letter-seed-${seed}`, tag, rules: ['K720', 'K721'], ask: ASK, tries, parts };
}
