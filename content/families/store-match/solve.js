const ASK = 'Pick the store family that fits how each set of data is used.';
const POOL = {
  kv: [
    ['Login sessions', 'Each session is read and saved whole, found only by its session id.'],
    ['Feature switches', 'One value per switch name. Nothing is ever searched inside a value.'],
    ['Saved carts', 'A cart is fetched and saved whole by its cart id, never queried inside.'],
    ['Short links', 'A short code is looked up to get its one web address.'],
  ],
  doc: [
    ['Product catalog', 'Products have differing nested fields, and shoppers search by several.'],
    ['Articles', 'Each page holds its tags and notes; pages are found by author or tag.'],
    ['Clinic forms', 'Forms differ in shape and are searched by fields inside them.'],
    ['Shop listings', 'Nested hours and branches, filtered by city and by category.'],
  ],
  col: [
    ['Sensor readings', 'Huge sparse rows; a read takes one group of columns for many readings.'],
    ['Click history', 'Very wide rows per user; a query reads just one group of columns.'],
    ['Meter data', 'Billions of rows with mostly empty columns, scanned one column group at a time.'],
  ],
  graph: [
    ['Account checks', 'Follow shared cards and phones between accounts, any number of steps out.'],
    ['Friend ideas', 'Walk from a person to friends of friends and further.'],
    ['Supplier risk', 'Find every product that depends, directly or not, on one supplier.'],
  ],
};
const RULE = { kv: 'K522', doc: 'K523', col: 'K524', graph: 'K525' };
const ENTRIES = Object.entries(POOL).flatMap(([bin, list]) => list.map(([label, text]) => ({ bin, label, text })));

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rulesOf = (bins) => [...new Set(bins.map((bin) => RULE[bin]))].sort();

export function solve(c) {
  const answer = Object.fromEntries(c.items.map((x) => [x.id, ENTRIES.find((e) => e.text === x.text).bin]));
  return { answer, rules: rulesOf(Object.values(answer)) };
}

export function generate(seed, tag = 'store-match', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const bins = level ? ['kv', 'doc', ['col', 'graph'][int(2)]] : shuffle(Object.keys(POOL)).slice(0, 3);
  const chosen = bins.map((bin) => shuffle(ENTRIES.filter((e) => e.bin === bin))[0]);
  const size = level ? 6 : 4 + int(3);
  chosen.push(...shuffle(ENTRIES.filter((e) => !chosen.includes(e))).slice(0, size - chosen.length));
  const items = shuffle(chosen).map(({ label, text }, i) => ({ id: `t${i + 1}`, label, text }));
  return { id: `store-match-seed-${seed}`, tag, rules: rulesOf(chosen.map((e) => e.bin)), ask: ASK, items };
}
