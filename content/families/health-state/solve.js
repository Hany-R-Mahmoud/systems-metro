const RULES = ['K315', 'K316'];
const ASK = 'For each check, say what happens to the server.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  let inside = true;
  let run = 0;
  const answer = c.checks.map((check) => {
    // Only results that argue for a change add up; any other result restarts the run.
    run = check === (inside ? 'fail' : 'pass') ? run + 1 : 0;
    if (run < (inside ? c.fall : c.rise)) return inside ? 'stays-in' : 'stays-out';
    run = 0;
    inside = !inside;
    return inside ? 'comes-back' : 'goes-out';
  });
  return { answer, rules: RULES };
}

export function generate(seed, tag = 'health-state', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const fall = level ? 3 + int(2) : 2 + int(3);
  const rise = 2 + int(2);
  const length = level ? 12 : Math.max(fall + rise, 6 + int(5));
  const back = level > 0 || random() < 0.75;
  for (;;) {
    const checks = Array.from({ length }, () => (random() < 0.55 ? 'fail' : 'pass'));
    const c = { id: `health-state-seed-${seed}`, tag, rules: RULES, ask: ASK, fall, rise, checks };
    const { answer } = solve(c);
    const out = answer.indexOf('goes-out');
    if (out < 0 || (back && !answer.includes('comes-back'))) continue;
    if (!level) return c;
    // Level 1 also needs a fail run that stops one short before the server goes out.
    const short = `${'f'.repeat(fall - 1)}p`;
    if (`p${checks.slice(0, out).map((x) => x[0]).join('')}`.includes(`p${short}`)) return c;
  }
}
