const ASK = 'Put the steps in order. Each message is sent after the one before arrives.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const byLabel = (a, b) => (a.label < b.label ? -1 : 1);
const tile = (id, label) => ({ id, label });
const fact = (label, value) => ({ label, value });
const count = (n) => (n === 1 ? '1 byte' : `${n} bytes`);

function closing(c) {
  const byClient = c.closer === 'client';
  const [A, B] = byClient ? ['C', 'S'] : ['S', 'C'];
  const [first, other] = byClient ? ['Client', 'Server'] : ['Server', 'Client'];
  const a = c.closerNext;
  const b = c.otherNext;
  const n = c.bytes;
  return {
    facts: [
      fact('Closes first', first.toLowerCase()),
      fact(`${first}'s next seq`, `${a}`),
      fact(`${other}'s next seq`, `${b}`),
      fact(`${other} still sends`, count(n)),
      fact(`${other} sends FIN`, 'once its data is ACKed'),
    ],
    tiles: [
      tile('fin-a', `${A}: FIN seq=${a}`),
      tile('ack-fin-a', `${B}: ACK ack=${a + 1}`),
      tile('data', `${B}: data ${count(n)}`),
      tile('ack-data', `${A}: ACK ack=${b + n}`),
      tile('fin-b', `${B}: FIN seq=${b + n}`),
      tile('ack-fin-b', `${A}: ACK ack=${b + n + 1}`),
      tile('time-wait', `${A}: TIME-WAIT`),
      tile('ack-fin-a-same', `${B}: ACK ack=${a}`),
    ],
  };
}

function opening(c) {
  const x = c.clientStart;
  const y = c.serverStart;
  const facts = [fact('Client starts at', `${x}`), fact('Server starts at', `${y}`)];
  const tiles = [
    tile('syn', `C: SYN seq=${x}`),
    tile('synack', `S: SYN-ACK ack=${x + 1}`),
    tile('ack', `C: ACK ack=${y + 1}`),
    tile('synack-same', `S: SYN-ACK ack=${x}`),
  ];
  if (c.phase === 'open') tiles.push(tile('ack-same', `C: ACK ack=${y}`));
  else {
    facts.push(fact('Client then sends', count(c.bytes)));
    tiles.push(
      tile('data', `C: data ${count(c.bytes)}`),
      tile('data-ack', `S: ACK ack=${x + 1 + c.bytes}`),
      tile('data-ack-same', `S: ACK ack=${x + c.bytes}`),
    );
  }
  return { facts, tiles };
}

export function board(c) {
  const { facts, tiles } = c.phase === 'close' ? closing(c) : opening(c);
  // Sorted by label so the tray order does not hint at the answer.
  return { facts, tiles: tiles.sort(byLabel) };
}

export function solve(c) {
  if (c.phase === 'close') {
    return { answer: ['fin-a', 'ack-fin-a', 'data', 'ack-data', 'fin-b', 'ack-fin-b', 'time-wait'], rules: ['K108', 'K109', 'K110'] };
  }
  const answer = ['syn', 'synack', 'ack'];
  if (c.phase === 'data') answer.push('data', 'data-ack');
  return { answer, rules: ['K107', 'K108'] };
}

export function generate(seed, tag = 'tcp-exchange', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const start = () => 100 + int(800); // ack=x+1 must still fit the 18 character tile
  const bytes = () => [1, 10, 20, 50, 80, 100, 200, 300][int(8)];
  const phase = level === 1 ? 'close' : ['open', 'data', 'close'][int(3)];
  let inputs;
  if (phase === 'close') {
    inputs = { phase, closer: ['client', 'server'][int(2)], closerNext: start(), otherNext: start(), bytes: bytes() };
  } else {
    inputs = { phase, clientStart: start(), serverStart: start(), ...(phase === 'data' && { bytes: bytes() }) };
  }
  const rules = phase === 'close' ? ['K108', 'K109', 'K110'] : ['K107', 'K108'];
  return { id: `tcp-exchange-seed-${seed}`, tag, rules, ask: ASK, ...inputs, board: board(inputs) };
}
