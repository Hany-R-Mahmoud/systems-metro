const ASK = 'Put each copy where it saves the most work. One of the four must not be cached anywhere.';

// One pool per sort of item; a case takes one name from each.
const SORTS = [
  { note: "one user's reply, marked private", kind: 'reply', directive: 'private',
    names: ['Order list', 'Inbox page', 'Cart page', 'Profile page', 'Saved places'] },
  { note: 'same reply for everyone, public', kind: 'reply', directive: 'public',
    names: ['Logo image', 'App script', 'Bus timetable', 'Product photo', 'Help article'] },
  { note: 'database row the app builds pages from', kind: 'row', directive: '',
    names: ['Price row', 'Stock count', 'Tax rate table', 'Seller record', 'Feature settings'] },
  { note: 'reply marked no-store', kind: 'reply', directive: 'no-store',
    names: ['Bank statement', 'One-time code', 'Medical result', 'Password form', 'Payment receipt'] },
];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const id = (test) => c.items.find(test).id;
  return {
    answer: {
      device: id((i) => i.directive === 'private'),
      edge: id((i) => i.directive === 'public'),
      data: id((i) => i.kind === 'row'),
    },
    rules: ['K402', 'K403', 'K404', 'K1'],
    notCached: id((i) => i.directive === 'no-store'),
  };
}

export function generate(seed, tag = 'cache-place', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const drawn = SORTS.map(({ names, ...sort }) => ({ name: names[int(names.length)], ...sort }));
  const items = [];
  while (drawn.length) items.push({ id: `t${items.length + 1}`, ...drawn.splice(int(drawn.length), 1)[0] });
  return { id: `cache-place-seed-${seed}`, tag, rules: ['K401', 'K402', 'K403', 'K404', 'K1'], ask: ASK, items };
}
