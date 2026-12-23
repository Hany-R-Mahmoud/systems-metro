const ask = (c) => (c.cAsks === undefined
  ? "Set when A's lease ends, and when B gets the lock."
  : "Set when A's lease ends, then when B and when C get the lock.");

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const end = (c.renews.at(-1) ?? 0) + c.lease;
  const b = Math.max(c.bAsks, end);
  const answer = c.cAsks === undefined ? { end, b } : { end, b, c: Math.max(c.cAsks, b + c.lease) };
  return { answer, rules: ['K820', 'K821'] };
}

export function board(c) {
  const third = c.cAsks !== undefined;
  const dial = (id, label) => ({ id, label, min: 0, max: 90, start: 0, unit: 's' });
  return {
    facts: [
      { label: 'Lease', value: `${c.lease} s, clocks agree` },
      { label: 'A locks at 0, renews', value: c.renews.length ? `at ${c.renews.map((t) => `${t} s`).join(', ')}` : 'never' },
      { label: 'A pauses at', value: `${c.pause} s, too long to renew again` },
      { label: 'B asks at', value: `${c.bAsks} s, and waits` },
      ...(third ? [
        { label: 'C asks at', value: `${c.cAsks} s, and waits` },
        { label: 'Queue', value: 'served in asking order; B never renews' },
      ] : []),
    ],
    dials: [dial('end', "A's lease ends"), dial('b', 'B gets the lock'), ...(third ? [dial('c', 'C gets the lock')] : [])],
  };
}

export function generate(seed, tag = 'lease-handover', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const between = (lo, hi) => lo + int(hi - lo + 1);
  const lease = between(5, 15);
  const renews = [];
  let last = 0;
  for (let i = int(4); i > 0; i--) {
    last += between(2, lease - 1);
    renews.push(last);
  }
  const end = last + lease;
  const pause = between(last + 1, end - 1);
  // B asks either while A still holds the lock or a little after the lease has ended.
  const bAsks = int(3) === 0 ? end + between(1, 10) : between(1, end - 1);
  const c = { id: `lease-handover-seed-${seed}`, tag, rules: ['K820', 'K821'], ask: '', lease, renews, pause, bAsks };
  if (level === 1) c.cAsks = bAsks + between(1, 20);
  c.ask = ask(c);
  return { ...c, board: board(c) };
}
