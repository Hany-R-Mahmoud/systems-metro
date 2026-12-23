const ASK = 'Put each message in the partition it goes to.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const parts = c.parts.map((p) => Object.fromEntries(p.messages.map((m) => [m.id, `p${m.key % p.count}`])));
  return { answer: { parts }, rules: parts.length > 1 ? ['K710', 'K712'] : ['K710'] };
}

export function board(c) {
  const grows = c.parts.length > 1;
  return {
    facts: [
      ...(grows
        ? c.parts.map((p) => ({ label: p.label, value: `${p.count} partitions` }))
        : [{ label: 'Partitions', value: `${c.parts[0].count}` }]),
      { label: 'Numbered', value: 'from 0' },
      { label: 'Key goes to', value: 'remainder of key ÷ count' },
    ],
    bins: Array.from({ length: Math.max(...c.parts.map((p) => p.count)) }, (_, i) => ({ id: `p${i}`, label: `Partition ${i}` })),
    parts: c.parts.map((p) => ({ label: p.label, items: p.messages.map((m) => ({ id: m.id, label: `${m.id}: key ${m.key}` })) })),
    // Unused on screen (each part has its own items); tests/d/check.mjs counts only top-level items.
    items: c.parts[0].messages.map((m) => ({ id: m.id, label: `${m.id}: key ${m.key}` })),
  };
}

export function generate(seed, tag = 'partition-pick', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const message = (key, i) => ({ id: `M${i + 1}`, key });
  let parts;
  let ok;
  do {
    const pool = Array.from({ length: 4 }, () => 1 + int(40));
    if (level === 1) {
      const count = 2 + int(3);
      const more = count + 1 + int(5 - count);
      const keys = Array.from({ length: 4 + int(2) }, () => pool[int(4)]);
      const later = [...keys].sort(() => random() - 0.5);
      parts = [
        { label: 'Before', count, messages: keys.map(message) },
        { label: 'After', count: more, messages: later.map((k, i) => message(k, keys.length + i)) },
      ];
      const moves = keys.map((k) => k % count !== k % more);
      ok = moves.includes(true) && moves.includes(false) && new Set(keys).size > 1;
    } else {
      const count = 2 + int(4);
      const keys = Array.from({ length: 4 + int(5) }, () => (int(2) ? pool[int(4)] : 1 + int(40)));
      parts = [{ label: 'Messages', count, messages: keys.map(message) }];
      // Dealing in turn by arrival must give a different answer.
      ok = keys.some((k, i) => k % count !== i % count) && new Set(keys.map((k) => k % count)).size > 1;
    }
  } while (!ok);
  const c = { id: `partition-pick-seed-${seed}`, tag, rules: solve({ parts }).rules, ask: ASK, parts };
  return { ...c, board: board(c) };
}
