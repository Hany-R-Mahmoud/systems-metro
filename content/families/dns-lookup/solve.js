const ASK = 'Trace the lookup until your device has the address.';
const NAMES = ['shop', 'mail', 'news', 'maps', 'docs', 'photos', 'music', 'files', 'chat', 'blog']
  .map((n) => `${n}.example.com`);

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TTLS = { address: [60, 300, 600], domainNs: [3600, 7200], tldNs: [86400, 172800] };

const usable = (record) => record !== null && record.age < record.ttl;
const shown = (record) => (record ? `${record.age} s old, TTL ${record.ttl} s` : 'not cached');

export function board(c) {
  return { address: shown(c.address), domainNs: shown(c.domainNs), tldNs: shown(c.tldNs) };
}

export function solve(c) {
  const answer = ['dev', 'res'];
  if (!usable(c.address)) {
    const from = usable(c.domainNs) ? 2 : usable(c.tldNs) ? 1 : 0;
    for (const server of ['root', 'tld', 'auth'].slice(from)) answer.push(server, 'res');
  }
  answer.push('dev');
  const cold = !c.address && !c.domainNs && !c.tldNs;
  return { answer, rule: cold ? 'K102' : 'K103' };
}

export function generate(seed, tag = 'dns-lookup', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const record = (ttls, fresh) => {
    if (random() < 0.2) return null;
    const ttl = ttls[int(ttls.length)];
    const r = random();
    if (r < fresh) return { age: 1 + int(ttl - 1), ttl };
    return { age: r < fresh + 0.15 ? ttl : ttl + 1 + int(ttl), ttl };
  };
  const inputs = {
    name: NAMES[int(NAMES.length)],
    address: record(TTLS.address, 0.25),
    domainNs: record(TTLS.domainNs, 0.5),
    tldNs: record(TTLS.tldNs, 0.6),
  };
  if (level === 1) {
    // One record is exactly at its TTL and every closer one is unusable, so that boundary decides.
    const keys = Object.keys(TTLS);
    const edge = int(keys.length);
    for (const key of keys.slice(0, edge)) if (usable(inputs[key])) inputs[key].age += inputs[key].ttl;
    const ttl = TTLS[keys[edge]][int(TTLS[keys[edge]].length)];
    inputs[keys[edge]] = { age: ttl, ttl };
  }
  return { id: `dns-lookup-seed-${seed}`, tag, rules: ['K101', 'K102', 'K103'], ask: ASK, ...inputs, board: board(inputs) };
}
