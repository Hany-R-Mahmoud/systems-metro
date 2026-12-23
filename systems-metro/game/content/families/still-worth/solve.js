const ASK = 'A worker starts each request now. Sort it: work on it, or drop it.';
const RULES = ['K927'];
// Up to 6 characters keeps every item label within 18.
const KINDS = ['Read', 'Write', 'Search', 'Report', 'Scan', 'Quote'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const takes = Object.fromEntries(c.jobs.map((j) => [j.kind, j.seconds]));
  const answer = Object.fromEntries(c.requests.map((r) => [r.id, r.limit - r.waited >= takes[r.kind] ? 'work' : 'drop']));
  return { answer, rules: RULES };
}

export function generate(seed, tag = 'still-worth', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const names = [...KINDS];
  const jobs = Array.from({ length: level ? 2 : 1 }, () => ({ kind: names.splice(int(names.length), 1)[0], seconds: 2 + int(6) }));
  const count = 6 + int(3);
  const seen = new Set();
  const requests = [];
  const add = (job, left) => {
    const waited = Math.max(1 + int(9), 1 - left);
    const request = { kind: job.kind, waited, limit: waited + left };
    const key = `${request.kind} ${waited} ${request.limit}`;
    if (seen.has(key)) return;
    seen.add(key);
    requests.push(request);
  };
  // First the two edges: exactly enough (level 1) or enough, and a second short (level 1) or short.
  add(jobs[0], jobs[0].seconds + (level ? 0 : int(4)));
  add(jobs.at(-1), level ? jobs.at(-1).seconds - 1 : int(jobs.at(-1).seconds));
  // Each try draws from a space far larger than the list, so the bound is never near.
  for (let i = 0; i < 100 && requests.length < count; i++) {
    const job = jobs[int(jobs.length)];
    add(job, int(job.seconds + 8) - 2);
  }
  for (let i = requests.length - 1; i > 0; i--) {
    const k = int(i + 1);
    [requests[i], requests[k]] = [requests[k], requests[i]];
  }
  return {
    id: `still-worth-seed-${seed}`, tag, rules: RULES, ask: ASK, jobs,
    requests: requests.map((r, i) => ({ id: `r${i + 1}`, ...r })),
  };
}
