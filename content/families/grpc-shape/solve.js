const ASK = 'Sort each call into its shape.';

const POOL = {
  u: [
    'One user id in, one profile back',
    'One cart in, one total back',
    'One photo in, one caption back',
    'One question in, one yes or no back',
    'One huge file in one message, one receipt back',
  ],
  ss: [
    'One subscribe in, prices keep coming',
    'One search in, results arrive one by one',
    'One job id in, many progress notes back',
    'One city in, weather updates keep coming',
  ],
  cs: [
    'Readings sent one at a time, one average back',
    'A file sent in parts, one receipt back',
    'Log lines sent one by one, one count back',
    'Map points sent one by one, one distance back',
  ],
  bi: [
    'Both people keep sending chat lines',
    'Audio parts go up as captions come down',
    'Each player keeps sending and receiving moves',
    'Edits keep flowing both ways',
  ],
};
const HUGE = 'One huge file in one message, one receipt back';
const SHAPE = new Map(Object.entries(POOL).flatMap(([bin, texts]) => texts.map((t) => [t, bin])));

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  return { answer: Object.fromEntries(c.calls.map((call) => [call.id, SHAPE.get(call.text)])), rules: ['K220'] };
}

export function generate(seed, tag = 'grpc-shape', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  let texts;
  do {
    const left = [...SHAPE.keys()];
    // level 1 always holds the one huge message, at a random place
    const huge = level === 1 ? left.splice(left.indexOf(HUGE), 1) : [];
    texts = Array.from({ length: 5 }, () => left.splice(int(left.length), 1)[0]);
    if (level === 1) texts.splice(int(6), 0, ...huge);
  } while (new Set(texts.map((t) => SHAPE.get(t))).size < (level === 1 ? 4 : 3));
  const calls = texts.map((text, i) => ({ id: 'abcdef'[i], name: 'ABCDEF'[i], text }));
  return { id: `grpc-shape-seed-${seed}`, tag, rules: ['K220'], ask: ASK, calls };
}
