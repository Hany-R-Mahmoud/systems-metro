// Cause step of rule K306: close connections so that the next request or two go to one server.
const BELIEF = 'The next request goes to the server that closed a connection last.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const each = (c, value) => Object.fromEntries(c.servers.map((s) => [s.id, value(s)]));
const fewestOther = (c) => Math.min(...c.servers.filter((s) => s.id !== c.target).map((s) => s.open));

export function judge(c, answer) {
  const valid = c.servers.every((s) => Number.isInteger(answer?.[s.id]) && answer[s.id] >= 0 && answer[s.id] <= s.open);
  if (!valid) return { correct: false };
  const closed = c.servers.reduce((sum, s) => sum + answer[s.id], 0);
  const open = each(c, (s) => s.open - answer[s.id]);
  // Each request stays open, and has to find the target strictly the lowest.
  const others = c.servers.map((s) => s.id).filter((id) => id !== c.target);
  let miss; // the first request the target doesn't surely get, and who is in the way
  for (let n = 0; n < c.requests; n++) {
    const low = others.reduce((a, b) => (open[b] < open[a] ? b : a));
    if (open[low] <= open[c.target]) miss ??= { n, low, its: open[low], mine: open[c.target] };
    open[c.target] += 1;
  }
  const reaches = !miss;
  let where = c.requests === 1 ? `The next request goes to Server ${c.target}.`
    : `The next two requests both go to Server ${c.target}.`;
  if (miss) {
    const which = c.requests === 1 ? 'Next' : miss.n ? 'Second' : 'First';
    where = miss.its < miss.mine
      ? `${which} request: Server ${miss.low} has ${miss.its} open, Server ${c.target} has ${miss.mine}.`
      : `${which} request: Servers ${miss.low} and ${c.target} both have ${miss.its} open.`;
  }
  const notes = [`${closed} ${closed === 1 ? 'connection' : 'connections'} closed, at most ${c.budget} allowed.`, where];
  return { correct: reaches && closed <= c.budget, closed, reaches, notes };
}

export function solve(c) {
  // every setting of the dials, the first dial turning slowest
  const settings = c.servers.reduce((all, s) => all.flatMap((a) => Array.from({ length: s.open + 1 }, (_, n) => ({ ...a, [s.id]: n }))), [{}]);
  const right = settings.filter((answer) => judge(c, answer).correct);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: each(c, (s) => (s.id === c.target ? 1 : 0)) },
    extremes: [each(c, () => 0), each(c, (s) => s.open)],
    rule: 'K306',
  };
}

export const accepts = (c) => solve(c).accepts;

export function generate(seed, tag = 'least-conn-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const ids = [...(level === 1 ? 'ABCD' : 'ABC')];
  const target = ids[int(ids.length)];
  const requests = level === 1 ? 2 : 1 + int(2);
  const servers = ids.map((id) => ({ id, open: 2 + int(level === 1 ? 3 : 5) }));
  // Start the target high enough that closing just one connection is never enough.
  const low = fewestOther({ servers, target });
  const start = low + (requests === 1 ? 1 : 0) + int(level === 1 ? 2 : 3);
  servers.find((s) => s.id === target).open = start;
  // closes needed to be strictly lowest for every request; level 1 allows none to spare
  const budget = start - low + requests + (level === 1 ? 0 : int(2));
  const next = requests === 1 ? 'the next request goes' : 'the next two requests both go';
  const ask = `Close at most ${budget} connections so that ${next} to ${target}.`;
  return { id: `least-conn-cause-seed-${seed}`, tag, rules: ['K306'], ask, servers, budget, target, requests };
}
