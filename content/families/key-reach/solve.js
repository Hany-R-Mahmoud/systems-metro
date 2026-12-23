const ASKS = {
  deleted: 'These wrapping keys are gone. Which files can still be opened?',
  stolen: 'A thief has every stored file and these keys. Which can they open?',
  'data-key': "A thief has every stored file and one file's plain data key. Which can they open?",
};
const NAMES = ['Invoice', 'Report', 'Payroll', 'Scan', 'Photo', 'Ledger', 'Memo', 'Claim'];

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

export function solve({ files, event }) {
  const opens = {
    deleted: (f) => f.keys.some((k) => !event.keys.includes(k)),
    stolen: (f) => f.keys.some((k) => event.keys.includes(k)),
    'data-key': (f) => f.id === event.file,
  }[event.type];
  return { answer: Object.fromEntries(files.map((f) => [f.id, opens(f) ? 'open' : 'shut'])), rule: 'K1126' };
}

export function generate(seed, tag = 'key-reach', level = 0) {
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
  const type = level === 1 ? ['deleted', 'stolen'][int(2)] : ['deleted', 'stolen', 'stolen', 'deleted', 'data-key'][int(5)];
  const lost = shuffled(['A', 'B', 'C']).slice(0, level === 1 ? 2 : 1 + int(2)).sort();
  let files;
  let event;
  // At least one file opens and one stays shut.
  do {
    files = Array.from({ length: 4 + int(5) }, (_, i) => ({
      id: `f${i + 1}`,
      name: `${NAMES[i]} ${i + 1}`,
      keys: shuffled(['A', 'B', 'C']).slice(0, 1 + int(2)).sort(),
    }));
    event = type === 'data-key' ? { type, file: files[int(files.length)].id } : { type, keys: lost };
    const answers = Object.values(solve({ files, event }).answer);
    if (new Set(answers).size > 1 && !telling(answers)) break;
  } while (true);

  const which = `wrapping key${lost.length > 1 ? 's' : ''} ${lost.join(' and ')}`;
  const text = {
    deleted: `W${which.slice(1)} ${lost.length > 1 ? 'are' : 'is'} deleted`,
    stolen: `A thief has every stored file and ${which}`,
    'data-key': `A thief has the plain data key of ${files.find((f) => f.id === event.file)?.name}`,
  }[type];
  return {
    id: `key-reach-seed-${seed}`, tag, rules: ['K1126'], ask: ASKS[type], files, event,
    board: { event: text, items: files.map((f) => ({ id: f.id, label: `${f.name}: ${f.keys.join(', ')}` })) },
  };
}
