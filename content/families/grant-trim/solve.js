const ASK = 'Tap every permission to take away so only what the code needs is left.';
const VERBS = ['read', 'add', 'change', 'delete'];
const THINGS = ['products', 'orders', 'payroll', 'reviews', 'invoices', 'users', 'carts', 'refunds'];

// Items that come grouped by answer, or in a repeating turn, give the answer away.
function telling(seq) {
  const kinds = new Set(seq).size;
  if (kinds < 2 || kinds === seq.length || seq.length < 4) return false;
  return seq.filter((x, i) => i && x !== seq[i - 1]).length === kinds - 1 || seq.every((x, i) => x === seq[i % kinds]);
}

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve({ calls, grants }) {
  const used = (g) => calls.some((c) => c.verb === g.verb && c.thing === g.thing);
  // No call has the verb "all", so a broad grant is never used as it stands.
  return { answer: grants.filter((g) => !used(g)).map((g) => g.id), rule: 'K1131' };
}

export function generate(seed, tag = 'grant-trim', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffled = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const things = shuffled(THINGS).slice(0, 3);
  const all = things.flatMap((thing) => VERBS.map((verb) => ({ verb, thing })));
  // Level 1: three verbs on the first thing, one or two of them used.
  const same = level === 1 ? shuffled(all.filter((g) => g.thing === things[0])).slice(0, 3) : [];
  const fixed = same.slice(0, level === 1 ? 1 + int(2) : 0);
  const others = shuffled(all.filter((g) => !(level === 1 && g.thing === things[0])));
  const calls = [...fixed, ...others.splice(0, level === 1 ? 1 + int(2) : 2 + int(3))];
  const spare = [
    ...same.slice(fixed.length),
    ...shuffled([...others, { verb: 'all', thing: things[int(3)] }, { verb: 'all', thing: things[int(3)] }]
      .filter((g, i, list) => list.findIndex((x) => x.verb === g.verb && x.thing === g.thing) === i)),
  ];
  const size = Math.max(calls.length + same.length - fixed.length + 1, 5) + int(level === 1 ? 3 : 4);
  let grants;
  do {
    grants = shuffled([...calls, ...spare.slice(0, size - calls.length)])
      .map(({ verb, thing }) => ({ id: `${verb}-${thing}`, verb, thing }));
  } while (telling(grants.map((g) => calls.some((c) => c.verb === g.verb && c.thing === g.thing))));
  const shown = shuffled(calls);
  const does = shown.map((c) => `${c.verb}s ${c.thing}`).join(', ');
  return { id: `grant-trim-seed-${seed}`, tag, rules: ['K1131'], ask: ASK, calls: shown, grants, board: { does } };
}
