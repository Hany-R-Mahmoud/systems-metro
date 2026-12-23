const ASK = 'All a page sends and receives must share one channel. Give each page the first on the list that can.';
const RULES = ['K126', 'K127', 'K128', 'K129'];
// Two pools, so that a name never contradicts whether the page sends.
const SENDERS = ['Chat', 'Game', 'Whiteboard', 'Code editor', 'Team notes', 'Shared map', 'Card table',
  'Support chat', 'Auction bids', 'Quiz buzzer'];
const LISTENERS = ['Scores', 'Parcel status', 'Build log', 'Stock prices', 'News ticker', 'Train times',
  'Flight status', 'Weather alerts', 'Sales totals', 'Server health', 'Queue number', 'Oven timer', 'Vote count',
  'Ride tracker'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = {};
  for (const p of c.pages) answer[p.id] = p.sends ? 'ws' : p.proxyHolds ? 'poll' : 'sse';
  return { answer, rules: [...RULES] };
}

export function board(c) {
  return {
    client: c.pages.map((p) => ({ label: p.name, sub: p.sends ? 'sends anytime' : 'only listens' })),
    proxy: c.pages.map((p) => ({ label: p.name, sub: p.proxyHolds ? 'holds replies' : 'streams' })),
  };
}

export function generate(seed, tag = 'push-channel', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  // At least one page of each kind, so every bin is used. Level 1: eight pages, at least two of each.
  const kinds = level === 1 ? ['ws', 'ws', 'sse', 'sse', 'poll', 'poll'] : ['ws', 'sse', 'poll'];
  while (kinds.length < (level === 1 ? 8 : 6)) kinds.push(['ws', 'sse', 'poll'][int(3)]);
  const senders = shuffle([...SENDERS]);
  const listeners = shuffle([...LISTENERS]);
  const pages = shuffle(kinds).map((kind) => {
    const name = (kind === 'ws' ? senders : listeners).pop();
    return { id: name.toLowerCase().replaceAll(' ', '-'), name, sends: kind === 'ws', proxyHolds: kind === 'poll' };
  });
  const c = { id: `push-channel-seed-${seed}`, tag, rules: [...RULES], ask: ASK, pages };
  return { ...c, board: board(c) };
}
