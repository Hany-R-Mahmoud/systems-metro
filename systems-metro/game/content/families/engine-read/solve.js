const ASK = 'Tap what this lookup reads, in order, until it has its answer.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const fileName = (tile) => `File ${tile.slice(1)}`;

function fileText(f) {
  if (f.filter === 'no') return 'filter says no';
  const held = f.keys.join(', ');
  const gone = f.deleted.length ? `${f.deleted.join(', ')} as deleted` : '';
  return `filter says maybe; holds ${[held, gone].filter(Boolean).join(', and ')}`;
}

export function boardOf(c) {
  const facts = [
    { label: 'Engine', value: c.engine === 'btree' ? 'B-tree' : 'LSM-tree' },
    { label: 'Look up', value: `key ${c.key}` },
  ];
  if (c.engine === 'btree') {
    const kind = (tile) => (tile.startsWith('in') ? 'Inner' : 'Leaf');
    const items = c.pages.map((p) => ({
      id: p.tile, label: p.tile === 'root' ? 'Root' : `${kind(p.tile)} ${p.lo}-${p.hi}`, piece: 'store',
    }));
    return { facts, items };
  }
  facts.push({ label: 'Memtable', value: `holds ${c.memtable.join(', ')}` });
  c.files.forEach((f, i) => facts.push({ label: `${fileName(f.tile)}${i ? '' : ' (newest)'}`, value: fileText(f) }));
  const items = [{ id: 'mem', label: 'Memtable', piece: 'cache' },
    ...c.files.map((f) => ({ id: f.tile, label: fileName(f.tile), piece: 'store' }))];
  return { facts, items };
}

export function solve(c) {
  if (c.engine === 'btree') {
    const path = c.pages.filter((p) => p.lo <= c.key && c.key <= p.hi).map((p) => p.tile);
    return { answer: { parts: [path] }, rules: ['K504'] };
  }
  const read = ['mem'];
  if (!c.memtable.includes(c.key)) {
    for (const f of c.files) {
      if (f.filter === 'no') continue;
      read.push(f.tile);
      if (f.keys.includes(c.key) || f.deleted.includes(c.key)) break;
    }
  }
  return { answer: { parts: [read] }, rules: ['K520', 'K521'] };
}

export function generate(seed, tag = 'engine-read', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const base = { id: `engine-read-seed-${seed}`, tag, ask: ASK };
  let c;
  if (int(2)) {
    const w = [10, 15, 20, 24][int(4)];
    const page = (tile, from, to) => ({ tile, lo: from * w + 1, hi: to * w });
    const pages = [page('root', 0, 4), page('in1', 0, 2), page('in2', 2, 4),
      ...[0, 1, 2, 3].map((i) => page(`lf${i + 1}`, i, i + 1))];
    const key = level ? int(4) * w + (int(2) ? w : 1) : 1 + int(4 * w);
    c = { ...base, rules: ['K504'], engine: 'btree', key, pages };
  } else {
    const key = 1 + int(99);
    const used = new Set([key]);
    const others = (count) => Array.from({ length: count }, () => {
      let k;
      do k = 1 + int(99); while (used.has(k));
      used.add(k);
      return k;
    });
    const sorted = (list) => list.sort((a, b) => a - b);
    const kinds = () => Array.from({ length: 3 }, () => ['no', 'miss', 'hit', 'gone'][int(4)]);
    let chosen = kinds();
    const stopsAt = (list) => {
      const i = list.findIndex((k) => k === 'hit' || k === 'gone');
      return i < 0 ? list.length : i;
    };
    // Level 1: a filter says no, and a file without the key is read on the way.
    while (level && !(chosen.includes('no') && chosen.slice(0, stopsAt(chosen)).includes('miss'))) chosen = kinds();
    const memtable = others(2);
    if (!level && int(8) === 0) memtable[0] = key;
    const files = chosen.map((kind, i) => {
      const [a, b] = others(2);
      return {
        tile: `f${3 - i}`,
        filter: kind === 'no' ? 'no' : 'maybe',
        keys: kind === 'hit' ? sorted([key, a]) : kind === 'gone' ? [a] : sorted([a, b]),
        deleted: kind === 'gone' ? [key] : [],
      };
    });
    c = { ...base, rules: ['K520', 'K521'], engine: 'lsm', key, memtable: sorted(memtable), files };
  }
  return { ...c, board: boardOf(c) };
}
