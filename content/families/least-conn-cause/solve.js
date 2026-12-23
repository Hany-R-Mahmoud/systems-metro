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

// Each request stays open. It reaches the target only when the target is strictly the lowest.
function play(c, answer) {
  const open = each(c, (s) => s.open - answer[s.id]);
  const others = c.servers.map((s) => s.id).filter((id) => id !== c.target);
  return Array.from({ length: c.requests }, () => {
    const before = { ...open };
    const low = others.reduce((a, b) => (open[b] < open[a] ? b : a));
    const step = { before, low, its: open[low], mine: open[c.target], to: open[low] <= open[c.target] ? low : c.target };
    open[step.to] += 1;
    step.open = { ...open };
    return step;
  });
}

export function judge(c, answer) {
  const valid = c.servers.every((s) => Number.isInteger(answer?.[s.id]) && answer[s.id] >= 0 && answer[s.id] <= s.open);
  if (!valid) return { correct: false };
  const closed = c.servers.reduce((sum, s) => sum + answer[s.id], 0);
  const steps = play(c, answer);
  const first = steps.findIndex((s) => s.to !== c.target); // the first request the target doesn't surely get
  const miss = first < 0 ? undefined : { n: first, ...steps[first] };
  const reaches = !miss;
  let where = c.requests === 1 ? `The next request goes to Server ${c.target}.`
    : `The next two requests both go to Server ${c.target}.`;
  if (miss) {
    const which = c.requests === 1 ? 'the next' : miss.n ? 'the second' : 'the first';
    where = miss.its < miss.mine
      ? `Before ${which} request: Server ${miss.low} has ${miss.its} open, Server ${c.target} has ${miss.mine}.`
      : `Before ${which} request: Servers ${miss.low} and ${c.target} both have ${miss.its} open.`;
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

export function replay(c, answer) {
  const closes = each(c, (s) => answer?.[s.id] ?? 0);
  const closed = c.servers.reduce((sum, s) => sum + closes[s.id], 0);
  const badges = (open) => Object.fromEntries(Object.entries(open).map(([id, n]) => [id, `${n} open`]));
  const list = c.servers.filter((s) => closes[s.id]).map((s) => `${s.id} has ${s.open - closes[s.id]}`);
  const steps = play(c, closes);
  const frames = [
    { board: { badges: badges(each(c, (s) => s.open)) }, note: 'Open connections before any close' },
    {
      board: { badges: badges(each(c, (s) => s.open - closes[s.id])) },
      note: closed ? `After closing: ${list.join(', ')} open` : 'Nothing is closed',
    },
    // two frames a request: the choice with the counts before it arrives, then the counts with it
    ...steps.flatMap((s, n) => [
      {
        board: { token: 'lb', badges: badges(s.before) },
        note: s.to === c.target ? `Before request ${n + 1}: ${s.to} has ${s.mine} open, the fewest`
          : s.its < s.mine ? `Before request ${n + 1}: ${s.to} has ${s.its} open, ${c.target} has ${s.mine}`
            : `Before request ${n + 1}: ${s.to} has ${s.its} open, ${c.target} has ${s.mine}: tie`,
      },
      {
        at: c.servers.findIndex((server) => server.id === s.to),
        board: { token: s.to, badges: badges(s.open) },
        note: s.to === c.target || s.its < s.mine ? `Request ${n + 1} goes to ${s.to}: now ${s.open[s.to]} open`
          : `${c.target} is not sure: ${s.to} may take it, now ${s.open[s.to]} open`,
      },
    ]),
  ];
  const n = steps.findIndex((s) => s.to !== c.target);
  const over = closed > c.budget;
  const end = n >= 0 && over ? `Wrong: ${c.target} is not sure to get all, ${closed} closes pass ${c.budget}`
    : n >= 0 ? `Wrong: Server ${c.target} is not sure to get request ${n + 1}`
      : over ? `Wrong: ${closed} closes, at most ${c.budget} allowed`
        : `Right: all go to Server ${c.target}, ${closed} of ${c.budget} closes used`;
  frames.push({ board: {}, note: end });
  return frames;
}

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
