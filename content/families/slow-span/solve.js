const RULES = ['K1011', 'K1013'];
const ASK = 'Go down the chain of calls from the gateway to the service with the most time of its own.';
const NAMES = { gw: 'Gateway', auth: 'Auth', orders: 'Orders', stock: 'Stock', pricing: 'Pricing', db: 'Orders DB' };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const own = Object.fromEntries(c.spans.map((span) => [
    span.node,
    c.spans.reduce((left, child) => (child.parent === span.id ? left - child.ms : left), span.ms),
  ]));
  let at = c.spans.reduce((best, span) => (own[span.node] > own[best.node] ? span : best));
  const answer = [];
  for (; at; at = c.spans.find((span) => span.id === at.parent)) answer.unshift(at.node);
  return { answer, own, rules: RULES };
}

export function generate(seed, tag = 'slow-span', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const between = (low, high) => low + 10 * int((high - low) / 10 + 1);
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const k = int(i + 1);
      [out[i], out[k]] = [out[k], out[i]];
    }
    return out;
  };
  const services = shuffle(Object.keys(NAMES).slice(1));
  // The first three spans are a chain, so there is always a call inside a call.
  const tree = [{ node: 'gw', parent: -1, depth: 0 }];
  const add = (parent, node) => tree.push({ node, parent, depth: tree[parent].depth + 1 });
  add(0, services.pop());
  add(1, services.pop());
  if (level) {
    // Span 3 is three calls deep; one more under gw or the chain gives a parent two children.
    add(2, services.pop());
    add(int(3), services.pop());
    if (int(2)) add(int(3), services.pop());
  } else {
    const size = 4 + int(3);
    while (tree.length < size) {
      const open = tree.map((_, i) => i).filter((i) => tree[i].depth < 3);
      add(open[int(open.length)], services.pop());
    }
  }
  const kids = tree.map((_, i) => shuffle(tree.map((s, k) => (s.parent === i ? k : -1)).filter((k) => k >= 0)));
  const measure = (i) => {
    tree[i].ms = kids[i].reduce((sum, k) => sum + measure(k), tree[i].own);
    return tree[i].ms;
  };
  // Own times first, so the winner and its margin are chosen and never searched for.
  for (let attempt = 0; ; attempt++) {
    // After 20 draws take span 2: its caller is always longer.
    const winner = level ? 3 : attempt < 20 ? 1 + int(tree.length - 1) : 2;
    const top = level ? between(120, 200) : between(120, 300);
    const next = top - 10 * (1 + int(level ? 2 : 1));
    const second = level ? (winner + 1 + int(tree.length - 1)) % tree.length : -1;
    tree.forEach((s, i) => {
      // A span needs 10 ms before, between and after its calls.
      s.own = i === winner ? top : i === second ? next : between(Math.max(40, 10 * (kids[i].length + 1)), next);
    });
    measure(0);
    // The winner is not the longest span under the root.
    if (level || tree.some((s, i) => i > 0 && s.ms > tree[winner].ms)) break;
  }
  const place = (i, at) => {
    tree[i].startMs = at;
    const gaps = Array(kids[i].length + 1).fill(10);
    for (let left = tree[i].own / 10 - gaps.length; left > 0; left--) gaps[int(gaps.length)] += 10;
    let free = at + gaps[0];
    kids[i].forEach((k, n) => {
      place(k, free);
      free += tree[k].ms + gaps[n + 1];
    });
  };
  place(0, 0);
  let order = shuffle(tree.map((_, i) => i));
  // A list already in start order would read like the calls themselves.
  if (order.every((i, n) => n === 0 || tree[order[n - 1]].startMs <= tree[i].startMs)) order = order.reverse();
  const id = (i) => `s${order.indexOf(i) + 1}`;
  const spans = order.map((i) => {
    const { node, parent, startMs, ms } = tree[i];
    return {
      id: id(i), node, name: NAMES[node], parent: parent < 0 ? null : id(parent),
      by: parent < 0 ? 'no parent' : `by ${NAMES[tree[parent].node]}`, startMs, ms,
    };
  });
  // The links of the calls, and three more so the drawing does not show the tree.
  const key = (a, b) => [a, b].sort().join();
  const used = new Map(tree.slice(1).map((s) => [key(tree[s.parent].node, s.node), { from: tree[s.parent].node, to: s.node }]));
  const nodes = Object.keys(NAMES);
  const spare = nodes.flatMap((a, i) => nodes.slice(i + 1).map((b) => ({ from: a, to: b }))).filter((l) => !used.has(key(l.from, l.to)));
  const links = shuffle([...used.values(), ...shuffle(spare).slice(0, 3)]);
  return { id: `slow-span-seed-${seed}`, tag, rules: RULES, ask: ASK, spans, board: { links } };
}
