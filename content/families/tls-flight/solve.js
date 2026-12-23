const ASK = "Order the messages of this handshake. Leave out any it doesn't send.";
const RULES = { full: ['K122'], resume: ['K124'], early: ['K124', 'K125'] };
const FLIGHT = {
  full: ['ch', 'sh', 'ee', 'cert', 'cv', 'sf', 'cf', 'req'],
  resume: ['ch', 'sh', 'ee', 'sf', 'cf', 'req'],
  early: ['ch', 'early', 'sh', 'ee', 'sf', 'cf'],
};
const LABEL = {
  ch: 'C: ClientHello',
  early: 'C: Early request',
  sh: 'S: ServerHello',
  ee: 'S: Extensions',
  cert: 'S: Certificate',
  cv: 'S: CertVerify',
  sf: 'S: Finished',
  cf: 'C: Finished',
  req: 'C: Request',
};
const SERVERS = ['cafe', 'library', 'clinic', 'bakery', 'garden', 'museum', 'bikes', 'ferry', 'school', 'market']
  .map((name) => `${name}.example.com`);
const REQUESTS = ['menu', 'hours', 'news', 'map', 'prices', 'events', 'photos', 'contact'].map((p) => `GET /${p}`);

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  return { answer: [...FLIGHT[c.mode]], replayable: c.mode === 'early', rules: [...RULES[c.mode]] };
}

export function board(c, both = false) {
  // The board keeps tile order, so it is mixed here. With `both`, early and late request are offered and
  // CertVerify is dropped to stay within 8 tiles; otherwise only the request that fits is offered.
  const ids = both ? ['cert', 'sh', 'early', 'req', 'ch', 'cf', 'ee', 'sf']
    : ['cert', 'sh', c.mode === 'early' ? 'early' : 'req', 'ch', 'cf', 'ee', 'sf', 'cv'];
  return { tiles: ids.map((id) => ({ id, label: LABEL[id] })) };
}

export function generate(seed, tag = 'tls-flight', level = 0) {
  const random = mulberry32(seed >>> 0);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const mode = pick(level === 1 ? ['resume', 'early'] : ['full', 'resume', 'early']);
  const c = {
    id: `tls-flight-seed-${seed}`, tag, rules: [...RULES[mode]], ask: ASK, mode, server: pick(SERVERS), request: pick(REQUESTS),
  };
  return { ...c, board: board(c, level === 1) };
}
