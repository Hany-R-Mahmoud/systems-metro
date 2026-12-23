const RULES = ['K1123', 'K1124', 'K1125'];

// Items that come grouped by answer, or in a repeating turn, give the answer away.
function telling(seq) {
  const kinds = new Set(seq).size;
  if (kinds < 2 || kinds === seq.length || seq.length < 4) return false;
  return seq.filter((x, i) => i && x !== seq[i - 1]).length === kinds - 1 || seq.every((x, i) => x === seq[i % kinds]);
}

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each spot with the protections that hide the value there; none listed means it is always readable.
const SPOTS = [
  ['wire-user', ['tlsUser']],
  ['balancer', []],
  ['wire-inner', ['tlsInner']],
  ['wire-db', ['tlsDb', 'field']],
  ['db-login', ['field']],
  ['disk', ['diskEncrypted', 'field']],
  ['export', ['exportEncrypted', 'field']],
];

export function solve(c) {
  return { answer: SPOTS.filter(([, hidden]) => !hidden.some((key) => c[key])).map(([id]) => id), rules: RULES };
}

export function generate(seed, tag = 'exposed-spots') {
  const random = mulberry32(seed >>> 0);
  const value = ['card number', 'ID number', 'health note'][Math.floor(random() * 3)];
  const on = (chance) => random() < chance;
  let c;
  do c = {
    id: `exposed-spots-seed-${seed}`, tag, rules: RULES,
    ask: `A thief can reach every spot below. Tap each one where the ${value} can be read.`,
    value,
    tlsUser: on(0.6), tlsInner: on(0.5), tlsDb: on(0.5),
    diskEncrypted: on(0.6), exportEncrypted: on(0.5), field: on(0.3),
  };
  while (telling(SPOTS.map(([id]) => solve(c).answer.includes(id))));
  return c;
}
