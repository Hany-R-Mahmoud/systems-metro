const ASK = 'Order the steps still needed to get writes back safely and soon, and to have a spare again.';
const RULES = ['K920', 'K921', 'K922'];
const STEPS = ['detect', 'fence', 'promote', 'send', 'rebuild'];
// Names of up to 5 characters keep every tile label within 18.
const PAIRS = [['A', 'B'], ['East', 'West'], ['Blue', 'Green'], ['Oak', 'Elm'], ['Kite', 'Lark'], ['Rome', 'Oslo'],
  ['DB1', 'DB2'], ['Red', 'Gold'], ['Nile', 'Volga'], ['Mars', 'Vega'], ['Fig', 'Plum'], ['Jade', 'Opal'], ['Iris', 'Sage']];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  return { answer: STEPS.slice(c.done), rules: RULES };
}

// The tiles on offer (steps not done, plus the ones that don't belong) and what is done, in words.
function board(old, next, done, extras) {
  const tiles = [
    ['detect', `Checks fail: ${old}`, 'monitor'],
    ['fence', `Cut off ${old}`, 'lock'],
    ['promote', `Promote ${next}`, 'database'],
    ['send', `Writes go to ${next}`, 'balancer'],
    ['rebuild', 'Build new standby', 'replica'],
  ].slice(done);
  const distractors = { restart: [`${old} back as main`, 'database'], both: ['Write to both', 'client'] };
  for (const id of extras) tiles.push([id, ...distractors[id]]);
  const doneText = ['Nothing yet', 'Failure found', `Found, ${old} cut off`, `${old} cut off, ${next} promoted`][done];
  return { doneText, tiles: tiles.map(([id, label, piece]) => ({ id, label, piece })) };
}

export function generate(seed, tag = 'failover-order', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const k = int(i + 1);
      [list[i], list[k]] = [list[k], list[i]];
    }
    return list;
  };
  const [old, next] = PAIRS[int(PAIRS.length)];
  const done = int(level ? 2 : 4);
  const state = level || int(2) ? 'silent' : 'not answering';
  const extras = level ? ['restart', 'both'] : [['restart'], ['both'], ['restart', 'both']][int(3)];
  const shown = board(old, next, done, extras);
  shuffle(shown.tiles);
  return { id: `failover-order-seed-${seed}`, tag, rules: RULES, ask: ASK, old, next, state, done, extras, ...shown };
}
