const ASK = 'Walk the lookup, then the request, as far as they get. A DNS reply goes back to the Caller.';
const APPS = ['pay', 'cart', 'mail', 'search', 'users', 'stock'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const eligible = (c) => c.pods.filter((p) => p.app === c.selector && p.ready);

export function solve(c) {
  const matching = c.pods.filter((p) => p.app === c.selector);
  const listed = eligible(c);
  const answer = ['app', 'dns', 'app', ...(c.headless ? [] : ['svc']), ...listed.map((p) => p.id)];
  let rule = c.headless ? 'K1215' : 'K1214';
  if (!matching.length) rule = 'K1212';
  else if (listed.length < matching.length) rule = 'K1213';
  return { answer, rule };
}

const podName = (p) => `Pod ${p.id.slice(-1).toUpperCase()}`;

// Pods stand between Caller and Service IP, so the two sets of lines never share a path.
export function board(c) {
  const nodes = [
    { id: 'app', piece: 'client', label: 'Caller', at: [0, 1] },
    { id: 'dns', piece: 'dns', label: 'DNS', at: [0, 0] },
    { id: 'svc', piece: 'balancer', label: 'Service IP', at: [2, 1] },
    ...c.pods.map((p, i) => ({ id: p.id, piece: 'service', label: podName(p), tag: `app ${p.app}`, at: [1, i] })),
  ];
  const links = [
    { from: 'app', to: 'dns' },
    { from: 'app', to: 'svc' },
    ...c.pods.map((p) => ({ from: 'svc', to: p.id })),
    ...c.pods.map((p) => ({ from: 'app', to: p.id, dashed: true })),
  ];
  const failing = c.pods.filter((p) => !p.ready).map(podName).join(', ') || 'none';
  return { failing, nodes, links };
}

export function generate(seed, tag = 'name-to-instance', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const selector = APPS[int(APPS.length)];
  const other = APPS.filter((a) => a !== selector)[int(APPS.length - 1)];
  const headless = random() < 0.5;
  let pods;
  const poor = () => eligible({ selector, pods }).length > 1 || (level === 1
    && !(pods.some((p) => p.app === selector && !p.ready) && pods.some((p) => p.app !== selector && p.ready)));
  do {
    pods = ['pod-a', 'pod-b', 'pod-c'].map((id) => (
      { id, app: random() < 0.55 ? selector : other, ready: random() < 0.65 }));
  } while (poor());
  const c = {
    id: `name-to-instance-seed-${seed}`, tag, rules: ['K1212', 'K1213', 'K1214', 'K1215'], ask: ASK,
    selector, headless, pods,
  };
  return { ...c, board: board(c) };
}
