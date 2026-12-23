const ASK = 'For each situation, tap the method to send.';

const METHODS = {
  read: ['get', 'K201'],
  remove: ['delete', 'K201'],
  'create-server': ['post', 'K202'],
  'create-named': ['put', 'K203'],
  replace: ['put', 'K203'],
  change: ['patch', 'K204'],
};
const FIELDS = { note: 'title', task: 'due date', book: 'price', photo: 'caption', order: 'address' };
const SLUGS = ['draft', 'spring', 'plan-b', 'home-logo', 'gift', 'rush-1'];
const TEXTS = {
  read: [(r, n) => `Look at ${r} ${n} as it is now, changing nothing`, (r, n) => `Fetch ${r} ${n} to show it on screen`],
  'create-server': [
    (r, n, w) => `Add a new ${r}; the server picks its number`,
    (r) => `Send in a new ${r} and let the server number it`,
  ],
  'create-named': [(r, n, w) => `Store a new ${r} under the name ${w.slug}, picked by you`],
  replace: [
    (r, n) => `Overwrite ${r} ${n} with a complete new copy`,
    (r, n) => `Send all of ${r} ${n} again, replacing the old one`,
  ],
  change: [
    (r, n, w) => `Change only the ${w.field} of ${r} ${n}, sending just that`,
    (r, n, w) => `Send just the new ${w.field} of ${r} ${n}; keep the rest`,
  ],
  remove: [
    (r, n) => `Remove ${r} ${n}`,
    (r, n) => `${r[0].toUpperCase()}${r.slice(1)} ${n} is no longer wanted: get rid of it`,
  ],
};

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  return {
    answer: { parts: c.situations.map((s) => [METHODS[s.kind][0]]) },
    rules: [...new Set(c.situations.map((s) => METHODS[s.kind][1]))].sort(),
  };
}

export function generate(seed, tag = 'api-method-pick', level = 0) {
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

  const resource = pick(Object.keys(FIELDS));
  // One of the two kinds that invite a mistake is always there.
  const first = pick(['change', 'create-named']);
  const kinds = level === 1
    ? shuffle(['change', 'create-named', 'create-server', pick(['read', 'replace', 'remove'])])
    : shuffle([first, ...shuffle(Object.keys(METHODS).filter((k) => k !== first)).slice(0, 3)]);
  const numbers = shuffle([2, 3, 4, 5, 6, 7, 8, 9]);
  const words = { field: FIELDS[resource], slug: pick(SLUGS) };
  const situations = kinds.map((kind, i) => ({
    id: String(i + 1),
    kind,
    text: pick(TEXTS[kind])(resource, numbers[i], words),
  }));
  const c = { id: `api-method-pick-seed-${seed}`, tag, ask: ASK, resource, situations };
  return { ...c, rules: solve(c).rules };
}
