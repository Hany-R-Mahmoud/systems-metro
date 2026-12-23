const ASK = 'Sort each failed call: send it again, or give up.';
const RULES = ['K909', 'K910'];
// [method, the server can safely repeat it]
const KINDS = [['GET', false], ['PUT', false], ['DELETE', false], ['POST', false], ['POST', true]];
const WHY = ['lost', 'bad', 'busy'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const repeatable = (call) => call.method !== 'POST' || call.key;

export function solve(c) {
  const again = (call) => call.why === 'lost' && repeatable(call) && call.try < c.max;
  return { answer: Object.fromEntries(c.calls.map((call) => [call.id, again(call) ? 'again' : 'stop'])), rules: RULES };
}

export function generate(seed, tag = 'retry-call', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const max = 2 + int(3);
  const make = ([method, key], why, tries) => ({
    label: `${method}${key ? '+key' : ''} ${why} #${tries}`, method, key, why, try: tries,
  });
  const early = () => 1 + int(max - 1);
  // One call that is sent again and one POST that only looks as if it could be.
  const must = [make(KINDS[int(3)], 'lost', early()), make(KINDS[3], 'lost', early())];
  if (level === 1) {
    must.push(make(KINDS[4], 'lost', early()), make(KINDS[[0, 1, 2, 4][int(4)]], 'lost', max), make(KINDS[int(5)], 'busy', early()));
  }
  const taken = new Set(must.map((call) => call.label));
  const all = KINDS.flatMap((kind) => WHY.flatMap((why) => Array.from({ length: max }, (_, i) => make(kind, why, i + 1))));
  // Lost calls come up twice as often, since they are the ones that need thought.
  const spare = shuffle([...all, ...all.filter((call) => call.why === 'lost')])
    .filter((call) => !taken.has(call.label) && taken.add(call.label));
  const size = level === 1 ? 8 : 6 + int(3);
  const calls = shuffle([...must, ...spare.slice(0, size - must.length)]).map((call, i) => ({ id: `c${i + 1}`, ...call }));
  return { id: `retry-call-seed-${seed}`, tag, rules: RULES, ask: ASK, max, calls };
}
