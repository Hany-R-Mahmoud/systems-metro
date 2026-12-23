const NEW = 'Order every step until only the new version runs.';
const OLD = 'Order every step until only the old version runs.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sizeOf = (c) => c.extra || c.missing;

export function solve(c) {
  const batches = Math.ceil(c.copies / sizeOf(c));
  const times = (n, steps) => Array.from({ length: n }, () => steps).flat();
  const forward = c.extra ? ['add-new', 'ready', 'drop-old'] : ['drop-old', 'add-new', 'ready'];
  if (c.badAfter === null) return { answer: times(batches, forward), rule: 'K1017' };
  const back = c.extra ? ['add-old', 'ready', 'drop-new'] : ['drop-new', 'add-old', 'ready'];
  return { answer: [...times(c.badAfter, forward), ...times(c.badAfter, back)], rules: ['K1017', 'K1018'] };
}

// Every playable setting: at least 2 batches, at most 12 steps (so an undo after 2 batches at most),
// an undo only with a batch still to go.
function settings(level) {
  const out = [];
  for (let copies = 3; copies <= 8; copies++) {
    for (let size = 1; size <= 3; size++) {
      const batches = Math.ceil(copies / size);
      if (batches < 2) continue;
      for (const badAfter of [null, 1, 2]) {
        if (badAfter === null ? batches > 4 : badAfter >= batches) continue;
        if (level === 1 && (badAfter === null || copies <= 2 * size)) continue;
        for (const extra of [size, 0]) out.push({ copies, extra, missing: size - extra, badAfter });
      }
    }
  }
  return out;
}

export function generate(seed, tag = 'rolling-batches', level = 0) {
  const list = settings(level);
  const s = list[Math.floor(mulberry32(seed >>> 0)() * list.length)];
  const undo = s.badAfter !== null;
  return {
    id: `rolling-batches-seed-${seed}`, tag, rules: undo ? ['K1017', 'K1018'] : ['K1017'], ask: undo ? OLD : NEW, ...s,
    board: { size: sizeOf(s), undo: undo ? `after batch ${s.badAfter}` : 'never' },
  };
}
