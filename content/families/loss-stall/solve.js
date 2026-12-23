const ASK = 'Mark every file that cannot finish until the lost data is sent again.';
const POOL = ['logo', 'app', 'style', 'menu', 'photo', 'font', 'data', 'icons'];
const RULE = { '1.1': 'K118', 2: 'K119', 3: 'K120' };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sent = (c) => c.connections.flat().sort((a, b) => a.n - b.n);
const filesOf = (packets) => [...new Set(packets.map((p) => p.file))];

export function solve(c) {
  const held = new Set();
  for (const connection of c.connections) {
    const gap = connection.find((p) => c.lost.includes(p.n));
    if (!gap) continue;
    for (const p of connection) {
      if (c.version === '3' ? c.lost.includes(p.n) : p.n >= gap.n) held.add(p.file);
    }
  }
  const files = filesOf(sent(c));
  return {
    answer: files.filter((f) => held.has(f)),
    free: files.filter((f) => !held.has(f)),
    rule: RULE[c.version],
  };
}

export function board(c) {
  return {
    strips: c.connections.map((connection, i) => ({
      label: c.connections.length > 1 ? `Connection ${'AB'[i]}` : 'Sent, in order',
      items: connection.map((p) => ({ label: p.file, sub: `p${p.n}${c.lost.includes(p.n) ? ' lost' : ''}` })),
    })),
    files: filesOf(sent(c)).map((f) => ({ id: f, label: f })),
  };
}

export function generate(seed, tag = 'loss-stall', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const version = ['1.1', '2', '3'][int(3)];
  const files = shuffle([...POOL]).slice(0, level === 1 ? 5 + int(2) : 3 + int(4));
  const chunks = files.map((f) => Array(1 + int(2)).fill(f));
  let connections;
  let lost;
  if (version === '1.1') {
    // Each file stays in one piece on its connection; the two connections take turns at random.
    const split = 1 + int(files.length - 1);
    const queues = [chunks.slice(0, split).flat(), chunks.slice(split).flat()];
    connections = [[], []];
    for (let n = 1; queues[0].length + queues[1].length > 0; n++) {
      const i = !queues[0].length ? 1 : !queues[1].length ? 0 : int(2);
      connections[i].push({ n, file: queues[i].shift() });
    }
    lost = [1 + int(chunks.flat().length)];
  } else {
    const packets = shuffle(chunks.flat()).map((file, i) => ({ n: i + 1, file }));
    connections = [packets];
    if (version === '2') {
      // Lose a packet after at least one file has fully arrived, so something is left unmarked.
      const firstDone = Math.min(...files.map((f) => packets.findLast((p) => p.file === f).n));
      lost = [firstDone + 1 + int(packets.length - firstDone)];
    } else {
      const numbers = shuffle(packets.map((p) => p.n));
      lost = numbers.slice(0, 1 + int(2)).sort((a, b) => a - b);
    }
  }
  if (level === 1) {
    // Two lost packets, with at least one file held and at least one that still finishes.
    let s;
    do {
      lost = shuffle(connections.flat().map((p) => p.n)).slice(0, 2).sort((a, b) => a - b);
      s = solve({ version, connections, lost });
    } while (!s.answer.length || !s.free.length);
  }
  const c = { id: `loss-stall-seed-${seed}`, tag, rules: [RULE[version]], ask: ASK, version, connections, lost };
  return { ...c, board: board(c) };
}
