const ASK = 'Trace the coordinator to each service it calls, in order, and back after each call.';
const ALL = ['gallery', 'insurer', 'courier', 'guard', 'catalog'];
const NAME = { gallery: 'Gallery', insurer: 'Insurer', courier: 'Courier', guard: 'Guard', catalog: 'Catalog' };
const TIMES = ['once', 'twice', '3 times'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const at = c.steps.indexOf(c.fail.at);
  const after = c.pivot !== null && at > c.steps.indexOf(c.pivot);
  const calls = after
    ? [...c.steps.slice(0, at), ...Array(c.fail.tries).fill(c.fail.at), ...c.steps.slice(at)]
    : [...c.steps.slice(0, at + 1), ...c.steps.slice(0, at).reverse()];
  const rules = c.pivot === null ? ['K827', 'K828'] : after ? ['K829'] : ['K829', 'K828'];
  return { answer: ['saga', ...calls.flatMap((s) => [s, 'saga'])], rules };
}

export function board(c) {
  // tries is 0 for a refusal that is final.
  const fails = c.fail.tries ? `refused ${TIMES[c.fail.tries - 1]}, then works` : 'refused';
  return {
    facts: [
      { label: 'Fails', value: `${NAME[c.fail.at]}: ${fails}` },
      { label: 'In this game', value: 'any undoing runs newest first' },
    ],
    strips: [{ label: 'Steps, in order', items: c.steps.map((s) => ({ label: NAME[s], ...(s === c.pivot ? { sub: 'no way back' } : {}) })) }],
    nodes: [{ id: 'saga', piece: 'service', label: 'Coordinator' }, ...c.steps.map((s) => ({ id: s, piece: 'service', label: NAME[s] }))],
    links: c.steps.map((s) => ({ from: 'saga', to: s })),
  };
}

export function generate(seed, tag = 'saga-walk', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const steps = [...ALL];
  for (let drop = level === 1 ? 0 : int(3); drop > 0; drop--) steps.splice(int(steps.length), 1);
  let p;
  let at;
  if (level === 1) {
    // The failure is at the pivot or the step right after it.
    const after = int(2) === 0;
    p = after ? int(4) : 1 + int(4);
    at = after ? p + 1 : p;
  } else {
    p = int(4) === 0 ? -1 : int(steps.length);
    at = 1 + int(steps.length - 1); // never the first step: nothing would happen
  }
  const pivot = p < 0 ? null : steps[p];
  const fail = { at: steps[at], tries: p >= 0 && at > p ? 1 + int(3) : 0 };
  const data = { steps, pivot, fail };
  const c = { id: `saga-walk-seed-${seed}`, tag, rules: solve(data).rules, ask: ASK, ...data };
  return { ...c, board: board(c) };
}
