// Cause step of K503, K504 and K505: pick indexes that keep the page reads low and the writes cheap.
const BELIEF = 'The searches that run most often are the ones to index.';
const RULES = ['K503', 'K504', 'K505'];
const ASK = 'Mark the columns to index, so page reads and extra page writes stay within their limits.';
const COLUMNS = ['city', 'age', 'name', 'mail', 'tag', 'plan'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One entry per search: whether it goes through an index and what it adds to the two totals.
function play(c, marked) {
  const scan = Math.ceil(c.rows / c.perPage);
  let reads = 0;
  let writes = 0;
  return c.searches.map((s) => {
    const indexed = marked.includes(s.col);
    const viaIndex = indexed && c.levels + s.matches < scan;
    const pages = viaIndex ? c.levels + s.matches : scan;
    reads += s.runs * pages;
    if (indexed) writes += s.writes;
    return { s, indexed, viaIndex, pages, reads, writes };
  });
}

export function judge(c, answer) {
  const cols = c.searches.map((s) => s.col);
  if (!Array.isArray(answer) || !answer.every((id) => cols.includes(id)) || new Set(answer).size !== answer.length) return { correct: false };
  const { reads, writes } = play(c, answer).at(-1);
  const notes = [
    `${reads} page ${reads === 1 ? 'read' : 'reads'} a minute, at most ${c.maxReads} allowed.`,
    `${writes} extra write ${writes === 1 ? 'page' : 'pages'} per write, at most ${c.maxWrites} allowed.`,
  ];
  return { correct: reads <= c.maxReads && writes <= c.maxWrites, reads, writes, notes };
}

// Every choice of columns, smallest first.
function choices(c) {
  const cols = c.searches.map((s) => s.col);
  return Array.from({ length: 2 ** cols.length }, (_, bits) => cols.filter((_, i) => bits & (1 << i)))
    .sort((a, b) => a.length - b.length || String(a.map((x) => cols.indexOf(x))).localeCompare(String(b.map((x) => cols.indexOf(x)))));
}

function byRuns(c) {
  let room = c.maxWrites;
  const taken = [];
  for (const s of [...c.searches].sort((a, b) => b.runs - a.runs)) {
    if (s.writes <= room) { taken.push(s.col); room -= s.writes; }
  }
  return c.searches.map((s) => s.col).filter((col) => taken.includes(col));
}

export function solve(c) {
  const right = choices(c).filter((marked) => judge(c, marked).correct);
  return {
    answer: right[0],
    accepts: right,
    belief: { text: BELIEF, answer: byRuns(c) },
    extremes: [[], c.searches.map((s) => s.col)],
    rules: RULES,
  };
}

export const accepts = (c) => solve(c).accepts;

export function replay(c, answer) {
  const steps = play(c, Array.isArray(answer) ? answer : []);
  const frames = steps.map((x, at) => ({
    at,
    board: {
      token: x.viaIndex ? 'index' : 'table',
      badges: { table: `reads ${x.reads}`, index: `+${x.writes} a write` },
    },
    note: `${x.s.col}: ${x.viaIndex ? 'index' : 'full scan'}, ${x.s.runs} × ${x.pages} pages`,
  }));
  const { reads, writes } = steps.at(-1);
  frames.push({
    board: { badges: { table: `reads ${reads}`, index: `+${writes} a write` } },
    note: `Reads ${reads} of ${c.maxReads}; write pages ${writes} of ${c.maxWrites}`,
  });
  return frames;
}

export function generate(seed, tag = 'index-pages-cause', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const hard = level === 1;
  for (let tries = 0; tries < 20000; tries++) {
    const count = hard ? 4 : 3 + int(2);
    const perPage = [20, 50, 100][int(3)];
    const scan = 20 + int(41);
    const levels = 2 + int(2);
    const names = [...COLUMNS];
    const runs = new Set();
    while (runs.size < count) runs.add(2 + int(11));
    const flat = !hard && random() < 0.5; // half of the retries: every index costs one write page
    const searches = [...runs].map((n) => ({
      col: names.splice(int(names.length), 1)[0],
      runs: n,
      matches: random() < 0.25 ? scan + 1 + int(60) : 1 + int(Math.floor(scan / 2)),
      writes: flat ? 1 : 1 + int(3),
    }));
    const total = searches.reduce((sum, s) => sum + s.writes, 0);
    const c = { rows: scan * perPage, perPage, levels, searches, maxWrites: 2 + int(3) };
    if (total <= c.maxWrites) continue;
    // Level 1: one search whose index would not pay, and the read limit is the best that can be reached.
    if (hard && !searches.some((s) => levels + s.matches > scan)) continue;
    const reads = choices(c).map((m) => play(c, m).at(-1)).filter((x) => x.writes <= c.maxWrites).map((x) => x.reads);
    const best = Math.min(...reads);
    c.maxReads = hard ? best : best + int(21);
    const right = choices(c).filter((m) => judge(c, m).correct);
    if (!right.length || right[0].length === 0 || right.length > (hard ? 1 : count === 3 ? 2 : 5)) continue;
    if (judge(c, byRuns(c)).correct) continue;
    return { id: `index-pages-cause-seed-${seed}`, tag, rules: RULES, ask: ASK, ...c };
  }
  throw new Error(`index-pages-cause: no case for seed ${seed}`);
}
