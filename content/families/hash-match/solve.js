const NAMES = ['Ana', 'Bo', 'Cy', 'Dee', 'Eve', 'Fay', 'Gus', 'Hal', 'Ivy', 'Jo', 'Kim', 'Lee', 'Max', 'Ned', 'Pia', 'Raj'];
const PASSWORDS = ['tea42', 'moss9', 'sun7', 'kite3', 'lamp8', 'pear5', 'blue1', 'fox22'];
const SALTS = ['q7', 'k2', 'm4', 'z9', 't3', 'w8'];
const askFor = (name) => `Tap every account whose stored hash is the same as ${name}'s.`;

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

export function solve(c) {
  const answer = c.rows
    .filter((r) => r.password === c.target.password && r.salt === c.target.salt)
    .map((r) => r.id);
  return { answer, rules: ['K1105', 'K1108'] };
}

export function board(c) {
  const { name, password, salt } = c.target;
  return {
    facts: [
      { label: `${name}'s row`, value: `password ${password}, ${salt === 'none' ? 'no salt' : `salt ${salt}`}` },
      { label: 'Stored value', value: 'a hash of password and salt, same cost in every row' },
      { label: 'Passwords', value: 'shown for this game; a real table has none' },
    ],
    items: c.rows.map((r) => ({ id: r.id, label: `${r.name}: ${r.password}, ${r.salt}` })),
  };
}

export function generate(seed, tag = 'hash-match', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const pick = (list) => list[int(list.length)];
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const [name, ...names] = shuffle(NAMES);
  const target = { name, password: pick(PASSWORDS), salt: int(4) === 0 ? 'none' : pick(SALTS) };
  const otherSalt = () => pick([...SALTS, ...(target.salt === 'none' ? [] : ['none'])].filter((s) => s !== target.salt));
  const otherPassword = () => pick(PASSWORDS.filter((p) => p !== target.password));
  const match = () => [target.password, target.salt];
  const samePassword = () => [target.password, otherSalt()];
  const sameSalt = () => [otherPassword(), target.salt];
  const neither = () => [otherPassword(), otherSalt()];
  // Level 1: eight rows, each sharing the password or the salt.
  const size = level === 1 ? 8 : 4 + int(5);
  const matches = int(4) === 0 ? 0 : 1 + int(Math.min(3, size - 2));
  const fill = level === 1 ? [samePassword, sameSalt] : [samePassword, sameSalt, neither];
  const kinds = [...Array(matches).fill(match), samePassword, sameSalt];
  while (kinds.length < size) kinds.push(pick(fill));
  let order;
  do order = shuffle(kinds.slice(0, size));
  while (telling(order.map((kind) => kind === match)));
  const rows = order.map((kind, i) => {
    const [password, salt] = kind();
    return { id: names[i].toLowerCase(), name: names[i], password, salt };
  });
  const c = { id: `hash-match-seed-${seed}`, tag, rules: ['K1105', 'K1108'], ask: askFor(name), target, rows };
  return { ...c, note: 'Which rows share a password or a salt varies.', board: board(c) };
}
