const ASK = 'Put in order each node that stands for election, ending with the winner.';
const RULES = ['K810', 'K811', 'K812', 'K813'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A voter says no only to a log behind its own: last term first, then length.
const allows = (voter, c) => voter.lastTerm < c.lastTerm || (voter.lastTerm === c.lastTerm && voter.lastSlot <= c.lastSlot);

export function solve(c) {
  const need = Math.floor(c.nodes.length / 2) + 1;
  const up = c.nodes.filter((n) => n.up).sort((a, b) => a.ms - b.ms);
  const votes = {};
  for (const candidate of up) {
    votes[candidate.id] = 1 + up.filter((v) => v !== candidate && allows(v, candidate)).length;
    if (votes[candidate.id] >= need) break;
  }
  return { answer: Object.keys(votes), rules: ['K810', 'K811', 'K812'], votes, need };
}

export function board(c) {
  return {
    nodes: c.nodes.map((n, i) => ({
      id: n.id,
      piece: 'service',
      label: n.up ? `${n.id} ${n.ms} ms` : n.id,
      tag: n.up ? `t${n.lastTerm} s${n.lastSlot}` : 'down',
      at: [i % 3, Math.floor(i / 3)],
    })),
    tiles: c.nodes.map((n) => ({ id: n.id, label: n.id, piece: 'service' })),
  };
}

export function generate(seed, tag = 'election-order', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const n = level === 1 || int(2) ? 7 : 5;
  const need = Math.floor(n / 2) + 1;
  const down = level === 1 ? 2 : 1 + int(n - need);
  const up = n - down;
  const lose = level === 1 ? 2 : int(3);
  const term = 3 + int(6);
  // Logs by rank, 0 to 35: three terms of twelve lengths, so a higher rank is a log further on.
  const log = (rank) => ({ lastTerm: term - 2 + Math.floor(rank / 12), lastSlot: 2 + (rank % 12) });
  const between = (low, high) => low + int(high - low + 1);
  // The losers' logs get newer one by one, and the winner's is newer than all of theirs.
  const chosen = shuffle(Array.from({ length: 35 }, (_, i) => i)).slice(0, lose + 1).sort((a, b) => a - b);
  const winner = chosen[lose];
  const rest = up - lose - 1;
  const agree = between(need - 1 - lose, rest); // of the rest, how many the winner is not behind
  const early = lose > 0 && agree > 0 && lose + 1 < need && int(2) ? 1 : 0;
  const ranks = [...chosen];
  for (let i = 0; i < rest; i++) {
    if (i >= agree) ranks.push(between(winner + 1, 35));
    else if (i < early) ranks.push(between(0, chosen[0]));
    else ranks.push(int(3) ? between(lose ? chosen[lose - 1] + 1 : 0, winner) : winner);
  }
  // ranks are listed in timeout order; node names are dealt at random.
  let ms = 150 + 10 * int(3);
  const running = ranks.map((rank) => {
    const node = { up: true, ms, ...log(rank) };
    ms += 40 + 10 * int(3);
    return node;
  });
  const nodes = shuffle([...running, ...Array.from({ length: down }, () => ({ up: false }))])
    .map((node, i) => ({ id: `N${i + 1}`, ...node }));
  const c = { id: `election-order-seed-${seed}`, tag, rules: RULES, ask: ASK, term, nodes };
  return { ...c, board: board(c) };
}
