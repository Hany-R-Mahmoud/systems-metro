const RULES = ['K1123', 'K1124', 'K1125'];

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
  return {
    id: `exposed-spots-seed-${seed}`, tag, rules: RULES,
    ask: `A thief can reach every spot below. Tap each one where the ${value} can be read.`,
    value,
    tlsUser: on(0.6), tlsInner: on(0.5), tlsDb: on(0.5),
    diskEncrypted: on(0.6), exportEncrypted: on(0.5), field: on(0.3),
  };
}
