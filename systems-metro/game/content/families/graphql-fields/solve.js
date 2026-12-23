const ASK = 'Tap the fields the query has to name for this screen.';
const RULES = ['K223', 'K224'];
// Each schema: what each object holds (for the facts), and its paths with the words a screen uses for the values.
const SCHEMAS = {
  order: {
    facts: [['order has', 'id, total, status, buyer, items'], ['buyer has', 'name, email'], ['items have', 'title, price']],
    paths: [['id', 'order id'], ['total', 'order total'], ['status', 'order status'], ['buyer'], ['buyer.name', 'buyer name'],
      ['buyer.email', 'buyer email'], ['items'], ['items.title', 'item titles'], ['items.price', 'item prices']],
  },
  book: {
    facts: [['book has', 'title, year, pages, author, reviews'], ['author has', 'name, city'], ['reviews have', 'stars, text']],
    paths: [['title', 'book title'], ['year', 'book year'], ['pages', 'page count'], ['author'], ['author.name', 'author name'],
      ['author.city', 'author city'], ['reviews'], ['reviews.stars', 'review stars'], ['reviews.text', 'review text']],
  },
  trip: {
    facts: [['trip has', 'date, fare, distance, driver, stops'], ['driver has', 'name, rating'], ['stops have', 'city, time']],
    paths: [['date', 'trip date'], ['fare', 'trip fare'], ['distance', 'trip distance'], ['driver'], ['driver.name', 'driver name'],
      ['driver.rating', 'driver rating'], ['stops'], ['stops.city', 'stop cities'], ['stops.time', 'stop times']],
  },
};

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pathsOf = (schema) => [schema, ...SCHEMAS[schema].paths.map(([path]) => `${schema}.${path}`)];

export function solve(c) {
  const named = new Set();
  for (const wanted of c.wanted) {
    const parts = wanted.split('.');
    parts.forEach((_, i) => named.add(parts.slice(0, i + 1).join('.')));
  }
  return { answer: pathsOf(c.schema).filter((p) => named.has(p)).map((p) => p.replaceAll('.', '-')), rules: RULES };
}

export function generate(seed, tag = 'graphql-fields', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const schema = Object.keys(SCHEMAS)[int(3)];
  const { facts, paths } = SCHEMAS[schema];
  const pool = paths.filter(([, words]) => words);
  const take = () => pool.splice(int(pool.length), 1)[0];
  const picked = new Set();
  if (level === 1) {
    // a value from inside each nested object, so both parents have to be named
    for (const [parent] of paths.filter(([, words]) => !words)) {
      const inner = pool.filter(([path]) => path.startsWith(`${parent}.`));
      picked.add(pool.splice(pool.indexOf(inner[int(inner.length)]), 1)[0]);
    }
  }
  const more = level === 1 ? 2 + int(2) : 1 + int(4);
  for (let i = 0; i < more; i++) picked.add(take());
  const shown = paths.filter((p) => picked.has(p));
  const board = {
    facts: [...facts, ['Screen shows', shown.map(([, words]) => words).join(', ')]].map(([label, value]) => ({ label, value })),
    items: pathsOf(schema).map((p) => ({ id: p.replaceAll('.', '-'), label: p })),
  };
  const wanted = shown.map(([path]) => `${schema}.${path}`);
  return { id: `graphql-fields-seed-${seed}`, tag, rules: RULES, ask: ASK, schema, wanted, board };
}
