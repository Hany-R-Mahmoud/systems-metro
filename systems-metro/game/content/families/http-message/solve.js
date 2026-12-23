const ASK = 'Build both messages. Give Content-Length wherever the resource or error has content.';
// Path lengths keep the request line within an 18 character tile.
const PATHS = { GET: ['/tea', '/menu', '/map', '/faq', '/news'], HEAD: ['/tea', '/map', '/faq', '/log'], DELETE: ['/x', '/a', '/b', '/7'] };
const HOSTS = ['cafe.test', 'shop.test', 'blog.test', 'docs.test', 'zoo.test'];
const FOUND = ['green', 'black', 'hello', 'open', '12 seats', 'mint tea', 'open all day', 'soup, bread'];
const ERRORS = ['not found', 'no such page', 'gone', 'nothing here', 'missing'];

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
const status = (code) => tile(`s${code}`, `HTTP/1.1 ${code}`);
const length = (n) => tile(`len${n}`, `Content-Length: ${n}`);
const blank = () => tile('blank', '(empty line)');
const codeOf = (c) => ({ found: 200, deleted: 204, missing: 404 }[c.result]);

export function board(c) {
  const code = codeOf(c);
  const wrong = code === 200 ? (c.method === 'HEAD' ? 204 : 404) : 200;
  const n = c.body.length; // ASCII only, so characters are bytes
  const has = { found: `the resource "${c.body}"`, missing: `nothing; error text "${c.body}"`, deleted: 'removed it; nothing to send back' };
  const reply = [status(code), status(wrong), blank(), tile('body', `Body: ${c.body}`)];
  if (code !== 204) reply.push(length(n), length(c.method === 'HEAD' ? 0 : n + 2));
  // Sorted by label so the tray order does not hint at the answer.
  return {
    wants: `${c.method} ${c.path} on ${c.host}`,
    has: has[c.result],
    request: [
      tile('start', `${c.method} ${c.path} HTTP/1.1`),
      tile('host', `Host: ${c.host}`),
      blank(),
      tile('no-version', `${c.method} ${c.path}`),
      tile('status', 'HTTP/1.1 200'),
    ].sort(byLabel),
    reply: reply.sort(byLabel),
  };
}

export function solve(c) {
  const code = codeOf(c);
  const reply = [`s${code}`];
  if (code !== 204) reply.push(`len${c.body.length}`);
  reply.push('blank');
  if (code !== 204 && c.method !== 'HEAD') reply.push('body');
  return { answer: { parts: [['start', 'host', 'blank'], reply] }, rules: ['K114', 'K115', 'K116', 'K117'] };
}

export function generate(seed, tag = 'http-message', level = 0) {
  const random = mulberry32(seed >>> 0);
  const pick = (list) => list[Math.floor(random() * list.length)];
  // Level 1: every reply has no body although there is something there (HEAD, or a 204).
  const method = pick(level === 1 ? ['HEAD', 'DELETE'] : ['GET', 'HEAD', 'DELETE']);
  const result = level === 1 && method === 'DELETE' ? 'deleted' : pick([method === 'DELETE' ? 'deleted' : 'found', 'missing']);
  const inputs = { method, path: pick(PATHS[method]), host: pick(HOSTS), result, body: pick(result === 'missing' ? ERRORS : FOUND) };
  return { id: `http-message-seed-${seed}`, tag, rules: ['K114', 'K115', 'K116', 'K117'], ask: ASK, ...inputs, board: board(inputs) };
}
