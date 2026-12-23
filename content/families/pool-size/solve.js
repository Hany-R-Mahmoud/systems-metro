const ASK = 'Set the smallest pool for each kind of call that holds its load.';
const RULES = ['K915'];
const NAMES = ['Pay', 'Search', 'Mail', 'Maps', 'Photos', 'Chat'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  // Whole numbers up to the last division, so an exact product is never rounded up.
  const answer = Object.fromEntries(c.kinds.map((k) => [k.id, Math.ceil((k.rate * k.ms * (100 + c.spare)) / 100000)]));
  return { answer, rules: RULES };
}

export function generate(seed, tag = 'pool-size', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const names = [...NAMES];
  const count = level ? 3 + int(2) : 2 + int(3);
  const spare = level ? [20, 25, 50][int(3)] : [0, 0, 20, 25, 50][int(5)];
  const kinds = Array.from({ length: count }, () => {
    const [name] = names.splice(int(names.length), 1);
    return { id: name.toLowerCase(), name, rate: 2 + int(59), ms: 50 * (1 + int(40)) };
  });
  // At least one result rounds up at level 1: with rates up to 60, 10 ms more always breaks an exact product.
  const first = kinds[0];
  if (level && (first.rate * first.ms * (100 + spare)) % 100000 === 0) first.ms += 10;
  return { id: `pool-size-seed-${seed}`, tag, rules: RULES, ask: ASK, kinds, spare };
}
