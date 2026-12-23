// Cause step of K1110, K1113 and K1118: a token short enough to cut off, long enough to renew rarely.
const BELIEF = 'Signing out ends the token at once, so a long lifetime does no harm.';
const RULES = ['K1110', 'K1113', 'K1118'];
const LONGEST = 120; // the dial's top, also in family.json

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One as each token ends; the first token is not a renewal, and none is made at the last minute.
const renewals = (c, life) => Math.floor((c.hours * 60 - 1) / life);
const renewed = (c, life) => `${renewals(c, life)} ${renewals(c, life) === 1 ? 'renewal' : 'renewals'}`;
// Blocked just after a token is issued: its whole life and the margin are left.
const outAfter = (c, life) => life + c.margin;

export function judge(c, answer) {
  const life = answer?.lifetime;
  if (!Number.isInteger(life) || life < 1 || life > LONGEST) return { correct: false };
  const out = outAfter(c, life) <= c.outWithin;
  const rare = renewals(c, life) <= c.maxRenewals;
  const notes = [
    `A blocked user is out in ${outAfter(c, life)} min at worst, ${c.outWithin} min allowed.`,
    `${renewed(c, life)} in ${c.hours} h, ${c.maxRenewals} allowed.`,
  ];
  return { correct: out && rare, out, rare, notes };
}

const lifetimes = () => Array.from({ length: LONGEST }, (_, i) => i + 1);

export function solve(c) {
  const right = lifetimes().filter((lifetime) => judge(c, { lifetime }).correct).map((lifetime) => ({ lifetime }));
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: { lifetime: LONGEST } },
    extremes: [{ lifetime: 1 }, { lifetime: LONGEST }],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const life = answer?.lifetime ?? 1;
  const rare = renewals(c, life) <= c.maxRenewals;
  const out = outAfter(c, life) <= c.outWithin;
  const count = renewed(c, life);
  const marks = { issuer: rare ? 'right' : 'wrong' };
  return [
    {
      board: { token: 'issuer', badges: { issuer: count }, marks },
      note: `${count} in ${c.hours} h: ${rare ? 'within' : 'over'} ${c.maxRenewals}`,
    },
    {
      board: {
        token: 'api',
        badges: { issuer: count, api: `${outAfter(c, life)} min` },
        marks: { ...marks, api: out ? 'right' : 'wrong' },
      },
      note: `Blocked user is out in ${outAfter(c, life)} min: ${out ? 'within' : 'over'} ${c.outWithin} min`,
    },
  ];
}

const askOf = (c) => `Set the token lifetime: a blocked user is out within ${c.outWithin} min, with at most ${c.maxRenewals} renewals.`;
const boardOf = (c) => ({
  minutes: c.hours * 60,
  refused: c.margin ? `${c.margin} min after its end time (clock margin)` : 'at its end time; no clock margin',
});

export function generate(seed, tag = 'revoke-window-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const hard = level === 1;
  for (let tries = 0; tries < 20000; tries++) {
    const hours = pick([4, 8, 12, 24]);
    const margin = hard ? 2 + int(4) : int(3);
    const hi = 8 + int(83);
    const aim = hi - int(hard ? 5 : 20);
    if (aim < 2) continue;
    const made = { hours, margin, outWithin: hi + margin, maxRenewals: renewals({ hours }, aim) };
    const lo = Math.ceil((hours * 60) / (made.maxRenewals + 1));
    const width = hi - lo + 1;
    if (lo < 2 || width < (hard ? 1 : 2) || width > (hard ? 5 : 20)) continue;
    return {
      id: `revoke-window-cause-seed-${seed}`, tag, rules: RULES, ask: askOf(made), ...made, board: boardOf(made),
    };
  }
  throw new Error(`revoke-window-cause: no case for seed ${seed}`);
}
