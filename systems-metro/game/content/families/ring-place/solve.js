const ASK = 'Give each key its node at every step.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function stages(c) {
  const list = [c.nodes];
  for (const change of c.changes) {
    const now = list[list.length - 1];
    list.push(change.type === 'join' ? [...now, change.node] : now.filter((n) => n.id !== change.id));
  }
  return list;
}

function owner(nodes, pos) {
  const ring = [...nodes].sort((a, b) => a.pos - b.pos);
  return (ring.find((n) => n.pos > pos) ?? ring[0]).id;
}

export function solve(c) {
  const parts = stages(c).map((nodes) => Object.fromEntries(c.keys.map((k) => [k.id, owner(nodes, k.pos)])));
  return { answer: { parts }, rules: ['K617', 'K618'] };
}

export function generate(seed, tag = 'ring-place', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  for (;;) {
    const spots = [int(90), int(90), int(90), int(90)];
    const clear = spots.every((p, i) => spots.every((q, j) => i === j || Math.abs(p - q) >= 6));
    if (!clear) continue;
    const nodes = spots.slice(0, 3).sort((a, b) => a - b).map((pos, i) => ({ id: 'abc'[i], pos }));
    const join = { type: 'join', node: { id: 'd', pos: spots[3] } };
    const leave = { type: 'leave', id: 'abc'[int(3)] };
    const changes = level ? [join, leave] : [random() < 0.5 ? join : leave];
    const used = changes.includes(join) ? spots : spots.slice(0, 3);
    const top = Math.max(...used);
    const free = () => {
      for (;;) {
        const pos = int(100);
        if (!used.includes(pos)) return pos;
      }
    };
    const positions = new Set([top + 1 + int(99 - top)]);
    const size = 4 + int(3);
    while (positions.size < size) positions.add(free());
    const keys = [...positions].map((pos) => ({ id: `k${pos}`, pos }));
    const c = { nodes, changes, keys };
    const owners = solve(c).answer.parts;
    // every step moves at least one key and leaves at least one in place
    const telling = owners.slice(1).every((after, i) => {
      const moved = keys.filter((k) => after[k.id] !== owners[i][k.id]).length;
      return moved > 0 && moved < keys.length;
    });
    if (!telling) continue;
    const words = changes.map((x) => (x.type === 'join' ? `${x.node.id.toUpperCase()} joins at ${x.node.pos}` : `${x.id.toUpperCase()} leaves`));
    const names = changes.includes(join) ? ['a', 'b', 'c', 'd'] : ['a', 'b', 'c'];
    const labels = level ? ['Before', ...words.map((w) => `After ${w.split(' at ')[0]}`)] : ['Before', 'After'];
    const board = {
      nodes: nodes.map((n) => `${n.id.toUpperCase()} ${n.pos}`).join(' · '),
      change: words.join(', then '),
      bins: names.map((id) => ({ id, label: `Node ${id.toUpperCase()}` })),
      parts: labels.map((label) => ({ label })),
    };
    return { id: `ring-place-seed-${seed}`, tag, rules: ['K617', 'K618'], ask: ASK, ...c, board };
  }
}
