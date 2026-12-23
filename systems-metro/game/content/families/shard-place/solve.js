const ASK = 'Put each key on its shard, once by key range and once by hash value.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const place = (c, field) => Object.fromEntries(c.keys.map((k) => [k.id, c.shards.find((s) => k[field] >= s.lo && k[field] <= s.hi).id]));

function rulesOf(c) {
  const top = c.shards[c.shards.length - 1];
  return ['K613', 'K614', ...(c.keys.filter((k) => k.key >= top.lo).length >= 3 ? ['K616'] : [])];
}

export function solve(c) {
  return { answer: { parts: [place(c, 'key'), place(c, 'hash')] }, rules: rulesOf(c) };
}

export function board(c) {
  return {
    facts: [
      ...c.shards.map((s) => ({ label: `${s.id.toUpperCase()} holds`, value: `${s.lo} to ${s.hi}` })),
      { label: 'h', value: "the key's hash; same bounds" },
    ],
    bins: c.shards.map((s) => ({ id: s.id, label: s.id.toUpperCase(), piece: 'database' })),
    items: c.keys.map((k) => ({ id: k.id, label: `key ${k.key} · h ${k.hash}` })),
  };
}

export function generate(seed, tag = 'shard-place', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const between = (lo, hi) => lo + int(hi - lo + 1);
  let c;
  let ok;
  do {
    const count = level === 1 ? 4 : between(3, 4);
    const starts = [0];
    while (starts.length < count) {
      const lo = between(10, 90);
      if (starts.every((s) => Math.abs(s - lo) >= 10)) starts.push(lo);
    }
    starts.sort((a, b) => a - b);
    const shards = starts.map((lo, i) => ({ id: `s${i + 1}`, lo, hi: (starts[i + 1] ?? 100) - 1 }));
    const ends = shards.flatMap((s) => [s.lo, s.hi]);
    // Three neighbouring keys (the newest, half of the time), then one to three others.
    const base = int(2) ? 97 : between(0, 97);
    const values = [base, base + 1, base + 2];
    const size = between(4, 6);
    while (values.length < size) {
      const v = int(100);
      if (!values.includes(v)) values.push(v);
    }
    const hashes = [];
    while (hashes.length < size) {
      const h = level === 1 && !hashes.length ? ends[int(ends.length)] : int(100);
      if (!hashes.includes(h)) hashes.push(h);
    }
    for (let i = size - 1; i > 0; i--) {
      const j = int(i + 1);
      [hashes[i], hashes[j]] = [hashes[j], hashes[i]];
    }
    c = {
      id: `shard-place-seed-${seed}`, tag, rules: [], ask: ASK, shards,
      keys: values.sort((a, b) => a - b).map((key, i) => ({ id: `k${i + 1}`, key, hash: hashes[i] })),
    };
    const [byRange, byHash] = solve(c).answer.parts;
    // Level 1: four shards of unequal width.
    ok = c.keys.some((k) => byRange[k.id] !== byHash[k.id])
      && (level !== 1 || new Set(shards.map((s) => s.hi - s.lo)).size > 1);
  } while (!ok);
  c.rules = rulesOf(c);
  return { ...c, board: board(c) };
}
