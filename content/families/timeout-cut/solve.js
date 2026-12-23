const ASK = 'Tap every call the caller gives up on.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const waits = c.calls.map((call) => call.server + c.network);
  return { answer: c.calls.filter((_, i) => waits[i] > c.timeout).map((call) => call.id), waits, rule: 'K904' };
}

export function generate(seed, tag = 'timeout-cut', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const timeout = 100 * (2 + int(11));
  const network = 10 * (level === 1 ? 2 + int(14) : int(11));
  const edge = timeout - network; // the longest server time that is still accepted
  const times = [10 * (1 + int(edge / 10)), edge + 10 * (1 + int((2 * timeout - edge) / 10))];
  if (level === 1) {
    // One wait exactly on the limit, and one that is over only because of the network.
    times[1] = timeout + 10 * (1 + int(timeout / 10));
    times.push(edge, edge + 10 * (1 + int(network / 10)));
  }
  const size = level === 1 ? 8 + int(2) : 6 + int(4);
  const rest = shuffle(Array.from({ length: timeout / 5 }, (_, i) => 10 * (i + 1))).filter((t) => !times.includes(t));
  const calls = shuffle([...new Set([...times, ...rest])].slice(0, size)).map((server, i) => ({ id: `c${i + 1}`, server }));
  return { id: `timeout-cut-seed-${seed}`, tag, rules: ['K904'], ask: ASK, timeout, network, calls };
}
