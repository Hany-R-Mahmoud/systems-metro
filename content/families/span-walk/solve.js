const RULES = ['K1011', 'K1012'];
const ASK = 'Move the request through the calls in the order they ran, and back to the gateway.';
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
  const walk = (span) => c.spans
    .filter((child) => child.parent === span.id)
    .sort((a, b) => a.startMs - b.startMs)
    .flatMap((child) => [child.node, ...walk(child), span.node]);
  const root = c.spans.find((span) => span.parent === null);
  return { answer: [root.node, ...walk(root)], rules: RULES };
}

export function generate(seed, tag = 'span-walk', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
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
    add(2, services.pop());
    const twice = int(3);
    add(twice, tree[twice + 1].node);
    if (int(2)) add(int(3), services.pop());
  } else {
    const size = 4 + int(3);
    while (tree.length < size) {
      const open = tree.map((_, i) => i).filter((i) => tree[i].depth < 3);
      add(open[int(open.length)], services.pop());
    }
  }
  const kids = tree.map((_, i) => shuffle(tree.map((s, k) => (s.parent === i ? k : -1)).filter((k) => k >= 0)));
  const gaps = kids.map((list) => Array.from({ length: list.length + 1 }, () => 10 * (1 + int(3))));
  const measure = (i) => {
    tree[i].ms = kids[i].length
      ? kids[i].reduce((sum, k) => sum + measure(k), 0) + gaps[i].reduce((a, b) => a + b, 0)
      : 10 * (3 + int(10));
    return tree[i].ms;
  };
  measure(0);
  const place = (i, at) => {
    tree[i].startMs = at;
    let free = at + gaps[i][0];
    kids[i].forEach((k, n) => {
      place(k, free);
      free += tree[k].ms + gaps[i][n + 1];
    });
  };
  place(0, 0);
  let order = shuffle(tree.map((_, i) => i));
  // A list already in start order would give the walk away.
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
  return { id: `span-walk-seed-${seed}`, tag, rules: RULES, ask: ASK, spans, board: { links } };
}
