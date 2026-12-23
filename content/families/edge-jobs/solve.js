const RULES = ['K318', 'K319', 'K320'];
const ASK = 'Put each job at the gateway or in a service.';

// Fixed pool of jobs.
const GATEWAY = [
  'End TLS', 'Check login token', 'Limit request rate', 'Log every request',
  'Route by path', 'Add request ID', 'Reject bad API key', 'Count all requests',
].map((label) => ({ label, needs: 'every-service' }));
const SERVICE = [
  'Price the cart', 'Check stock level', 'Apply a discount', 'Sam sees order 7?',
  'Charge the order', 'Reserve a seat', 'Work out order tax', 'Approve a refund',
].map((label) => ({ label, needs: 'own-data' }));

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = Object.fromEntries(c.items.map((x) => [x.id, x.needs === 'every-service' ? 'gateway' : 'service']));
  return { answer, rules: RULES };
}

export function generate(seed, tag = 'edge-jobs', level = 0) {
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
  const least = level ? 3 : 2;
  const atGateway = least + int(count - 2 * least + 1);
  // At level 1 the two easy-to-misplace jobs lead their pools, so every case has them.
  const lead = (pool, label) => {
    const out = shuffle(pool);
    return level ? [...out.filter((x) => x.label === label), ...out.filter((x) => x.label !== label)] : out;
  };
  const picked = [
    ...lead(GATEWAY, 'Route by path').slice(0, atGateway),
    ...lead(SERVICE, 'Sam sees order 7?').slice(0, count - atGateway),
  ];
  const items = shuffle(picked).map((x, i) => ({ id: `i${i + 1}`, ...x }));
  return { id: `edge-jobs-seed-${seed}`, tag, rules: RULES, ask: ASK, items };
}
