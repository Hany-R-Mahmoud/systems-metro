const ASK = 'Build the frame the sender puts on its link: outermost part first.';
const DATA = ['a page request', 'a chat message', 'a photo', 'a search query', 'a sensor reading',
  'a file chunk', 'a video frame', 'a login form', 'a score update', 'an order'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const byLabel = (a, b) => (a.label < b.label ? -1 : 1);
const nodeName = (i, routers) => (i === 0 ? 'Laptop' : i > routers ? 'Server' : `Router ${i}`);

export function board(c, arriving = false) {
  const next = c.sender + 1;
  const toServer = next > c.routers;
  const link = (k) => ({ id: `link-r${k}`, label: `Link: to Router ${k}` });
  const linkServer = { id: 'link-server', label: 'Link: to Server' };
  const router = toServer ? c.routers : next;
  return {
    path: Array.from({ length: c.routers + 2 }, (_, i) => ({ label: nodeName(i, c.routers), ...(i === c.sender && { sub: 'sends' }) })),
    // Sorted by label so the tray order does not hint at the answer.
    tiles: [
      toServer ? linkServer : link(next),
      toServer ? link(c.routers) : linkServer,
      { id: 'ip-server', label: 'IP: to Server' },
      { id: `ip-r${router}`, label: `IP: to Router ${router}` },
      { id: 'tcp', label: 'TCP header' },
      { id: 'udp', label: 'UDP header' },
      { id: 'data', label: 'Data' },
      // The header the frame arrived with; on the last router it is already in the tray.
      ...(arriving && !toServer && c.sender > 0 ? [link(c.sender)] : []),
    ].sort(byLabel),
  };
}

export function solve(c) {
  const next = c.sender + 1;
  const link = next > c.routers ? 'link-server' : `link-r${next}`;
  return {
    answer: [link, 'ip-server', c.transport.toLowerCase(), 'data'],
    rules: c.sender > 0 ? ['K104', 'K105', 'K106'] : ['K104', 'K105'],
  };
}

export function generate(seed, tag = 'wrap-layers', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const transport = ['TCP', 'UDP'][int(2)];
  const hard = level === 1; // longest path, a router sends, and the arriving header is on offer
  const routers = hard ? 3 : 1 + int(3);
  const sender = hard ? 1 + int(routers) : int(routers + 1);
  const inputs = { transport, routers, sender, data: DATA[int(DATA.length)] };
  return { id: `wrap-layers-seed-${seed}`, tag, rules: ['K104', 'K105', 'K106'], ask: ASK, ...inputs, board: board(inputs, hard) };
}
