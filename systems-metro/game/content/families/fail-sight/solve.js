const ASK = 'Put each call under what the caller knows once it stops waiting.';
const RULES = ['K901', 'K902', 'K903'];
const REFUSED = ['Refused: port shut', 'No network route'];
const SILENT = ['Request lost', 'Server hangs', 'Dies mid-work', 'Saved, then dies', 'Reply lost'];
const WORD = { ok: 'OK', error: 'Error', garbled: 'Garbled' };
const SAYS = { ok: 'done', error: 'failed', garbled: 'unknown' };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function binOf(call, wait) {
  if (call.refused) return 'never';
  if (call.after === null || call.after > wait) return 'unknown';
  return SAYS[call.reply];
}

export function solve(c) {
  return { answer: Object.fromEntries(c.calls.map((call) => [call.id, binOf(call, c.wait)])), rules: RULES };
}

export function generate(seed, tag = 'fail-sight', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const wait = 3 + int(8);
  const refused = (label) => ({ label, refused: true, after: null, reply: null });
  const silent = (label) => ({ label, refused: false, after: null, reply: null });
  const replied = (reply, after) => ({ label: `${WORD[reply]} after ${after} s`, refused: false, after, reply });
  // A reply never lands exactly when the wait ends.
  const soon = (reply) => replied(reply, 1 + int(wait - 1));
  const late = (reply) => replied(reply, wait + 1 + int(8));

  const [shut, otherShut] = shuffle([...REFUSED]);
  const quiet = shuffle([...SILENT]);
  const must = [refused(shut), soon('ok'), soon('error')];
  if (level === 1) {
    must.push(silent('Request lost'), silent('Saved, then dies'), late(['ok', 'error'][int(2)]));
  } else {
    must.push([silent(quiet[0]), late('ok'), soon('garbled')][int(3)]);
  }
  const taken = new Set(must.map((call) => call.label));
  const spare = shuffle([refused(otherShut), ...quiet.map(silent), soon('garbled'), late('ok'), late('error'), late('garbled')])
    .filter((call) => !taken.has(call.label) && taken.add(call.label));
  const size = level === 1 ? 8 : 6 + int(3);
  const calls = shuffle([...must, ...spare.slice(0, size - must.length)]).map((call, i) => ({ id: `c${i + 1}`, ...call }));
  return { id: `fail-sight-seed-${seed}`, tag, rules: RULES, ask: ASK, wait, calls };
}
