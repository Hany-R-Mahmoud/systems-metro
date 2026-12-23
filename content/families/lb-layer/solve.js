const RULES = ['K312', 'K313', 'K314'];
const ASK = 'Sort each routing rule by the least the balancer must do to apply it.';

// Fixed pool of routing rules, as [label, scheme, what the rule reads].
const POOL = [
  ['TCP port 5432', 'tcp', 'address'], ['TCP port 25', 'tcp', 'address'],
  ['UDP port 53', 'udp', 'address'], ['UDP source IP', 'udp', 'address'],
  ['HTTP client IP', 'http', 'address'], ['HTTP port 8080', 'http', 'address'],
  ['HTTPS client IP', 'https', 'address'], ['HTTPS to port 443', 'https', 'address'],
  ['HTTP path /images', 'http', 'request'], ['HTTP host api', 'http', 'request'],
  ['HTTP method POST', 'http', 'request'], ['HTTP header beta', 'http', 'request'],
  ['HTTP query v=2', 'http', 'request'],
  ['HTTPS path /cart', 'https', 'request'], ['HTTPS cookie beta', 'https', 'request'],
  ['HTTPS method POST', 'https', 'request'], ['HTTPS query v=2', 'https', 'request'],
  ['HTTPS header beta', 'https', 'request'],
].map(([label, scheme, needs]) => ({ label, scheme, needs }));

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const binOf = (item) => {
  if (item.needs === 'address') return 'l4';
  return item.scheme === 'https' ? 'tls' : 'l7';
};

export function solve(c) {
  return { answer: Object.fromEntries(c.items.map((item) => [item.id, binOf(item)])), rules: RULES };
}

export function generate(seed, tag = 'lb-layer', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const count = level ? 8 : 6 + int(3);
  const pool = shuffle(POOL);
  const picked = [];
  const take = (test, n) => picked.push(...pool.filter((x) => test(x) && !picked.includes(x)).slice(0, n));
  if (level) take((x) => x.scheme === 'https' && x.needs === 'address', 1);
  for (const bin of ['l4', 'l7', 'tls']) take((x) => binOf(x) === bin, (level ? 2 : 1) - picked.filter((x) => binOf(x) === bin).length);
  take(() => true, count - picked.length);
  const items = shuffle(picked).map((x, i) => ({ id: `i${i + 1}`, ...x }));
  return { id: `lb-layer-seed-${seed}`, tag, rules: RULES, ask: ASK, items };
}
