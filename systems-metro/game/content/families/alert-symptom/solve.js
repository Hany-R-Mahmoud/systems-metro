const ASK = 'Put each finding where it belongs: page someone, or let it wait.';
// harm: 'now' users are hurt, 'soon' certain to be very soon, 'none' neither.
const POOL = {
  now: ['Checkout fails 8%', 'Logins fail 20%', 'Site takes 12 s', 'Search shows error', 'No emails arrive', 'Uploads all fail', 'Payments time out', 'Signups fail 30%', "Videos won't play", 'App opens blank'],
  soon: ['DB disk full in 1h', 'Cert ends in 2 h', 'No free IDs in 1h', 'Quota gone in 1 h', 'API key ends 1 h'],
  none: ['CPU 90%, all fast', '1 of 9 copies down', 'Memory 80%, steady', '1 of 3 spares dead', 'Queue 40, no delay', 'CPU spike, all ok', 'Test system down', 'Disk full in 6 wks', 'Cert ends in 90 d'],
};
const ALARMING = ['CPU 90%, all fast', '1 of 9 copies down', 'Memory 80%, steady', '1 of 3 spares dead', 'CPU spike, all ok', 'Queue 40, no delay'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  return { answer: Object.fromEntries(c.items.map((i) => [i.id, i.harm === 'none' ? 'wait' : 'page'])), rule: 'K1015' };
}

export function generate(seed, tag = 'alert-symptom', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const size = level === 1 ? 8 : 6 + int(3);
  const soon = level === 1 ? 2 : 1 + int(2);
  const none = level === 1 ? 3 + int(2) : 2 + int(size - soon - 2);
  const first = level === 1 ? shuffle([...ALARMING]).slice(0, 2) : [];
  const picked = [
    ...shuffle([...POOL.now]).slice(0, size - soon - none),
    ...shuffle([...POOL.soon]).slice(0, soon),
    ...first,
    ...shuffle(POOL.none.filter((x) => !first.includes(x))).slice(0, none - first.length),
  ];
  const harmOf = (label) => Object.keys(POOL).find((h) => POOL[h].includes(label));
  const items = shuffle(picked).map((label) => ({
    id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), label, harm: harmOf(label),
  }));
  return { id: `alert-symptom-seed-${seed}`, tag, rules: ['K1015'], ask: ASK, items };
}
