// Pure layout: diagram + size in, node positions and link routes out. No DOM.

const MIN = 56; // narrowest and lowest node
const MAX_W = 96;
const MAX_H = 88;
const STEP = 6; // router grid
const HANG = 16; // how far a badge under a node reaches below it, and a px to spare
const LANE = 5.5; // links running the same way nearer than this lie on each other
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round = (v) => Math.round(v * 10) / 10;
const pair = (l) => JSON.stringify([l.from, l.to].sort());

/**
 * Fills defaults, applies `chain`, checks ids. Throws on a bad diagram.
 * @returns {{nodes: object[], links: object[], zones: object[]}}
 */
export function normalise(diagram) {
  const fail = (message) => { throw new Error(`diagram${message}`); };
  if (!Array.isArray(diagram?.nodes) || !diagram.nodes.length) fail('.nodes: expected a non-empty list');
  const ids = new Set();
  const cells = new Set();
  const nodes = diagram.nodes.map((n, i) => {
    if (typeof n?.id !== 'string' || !n.id) fail(`.nodes[${i}].id: missing`);
    if (ids.has(n.id)) fail(`.nodes[${i}].id: "${n.id}" is used twice`);
    ids.add(n.id);
    if (n.at) {
      if (!Array.isArray(n.at) || n.at.length !== 2 || !n.at.every((v) => Number.isInteger(v) && v >= 0)) {
        fail(`.nodes[${i}].at: expected [column, row]`);
      }
      if (cells.has(`${n.at}`)) fail(`.nodes[${i}].at: [${n.at}] is taken`);
      cells.add(`${n.at}`);
    }
    return { ...n, label: String(n.label ?? n.id) };
  });
  const placed = nodes.filter((n) => n.at).length;
  if (placed && placed < nodes.length) fail('.nodes: give `at` to every node or to none');

  const known = (id, path) => { if (!ids.has(id)) fail(`${path}: no node "${id}"`); };
  const links = (diagram.links ?? []).map((l, i) => {
    known(l?.from, `.links[${i}].from`);
    known(l.to, `.links[${i}].to`);
    if (l.from === l.to) fail(`.links[${i}]: a node can't link to itself`);
    return { ...l };
  });
  if (diagram.chain) {
    for (let i = 1; i < nodes.length; i++) {
      const [a, b] = [nodes[i - 1].id, nodes[i].id];
      if (!links.some((l) => (l.from === a && l.to === b) || (l.from === b && l.to === a))) links.push({ from: a, to: b });
    }
  }
  const zones = (diagram.zones ?? []).map((z, i) => {
    if (!z?.id || !Array.isArray(z.nodes) || !z.nodes.length) fail(`.zones[${i}]: needs an id and nodes`);
    z.nodes.forEach((id) => known(id, `.zones[${i}].nodes`));
    return { ...z, label: String(z.label ?? ''), nodes: [...z.nodes] };
  });
  return { nodes, links, zones };
}

// Columns by longest path (links that close a cycle are ignored), rows ordered by neighbours.
function ranks({ nodes, links }) {
  const ids = nodes.map((n) => n.id);
  const out = new Map(ids.map((id) => [id, []]));
  const near = new Map(ids.map((id) => [id, []]));
  const incoming = new Set();
  for (const { from, to } of links) {
    out.get(from).push(to);
    near.get(from).push(to);
    near.get(to).push(from);
    incoming.add(to);
  }
  const seen = new Map();
  const forward = [];
  const post = [];
  const visit = (id) => {
    seen.set(id, 'open');
    for (const next of out.get(id)) {
      if (seen.get(next) === 'open') continue;
      forward.push([id, next]);
      if (!seen.has(next)) visit(next);
    }
    seen.set(id, 'done');
    post.push(id);
  };
  for (const id of [...ids.filter((i) => !incoming.has(i)), ...ids]) if (!seen.has(id)) visit(id);

  const u = new Map(ids.map((id) => [id, 0]));
  for (const id of post.reverse()) {
    for (const [a, b] of forward) if (a === id) u.set(b, Math.max(u.get(b), u.get(a) + 1));
  }
  const layers = [];
  for (const id of ids) (layers[u.get(id)] ??= []).push(id);
  const R = Math.max(...layers.map((l) => l.length));
  const v = new Map();
  const spread = (layer) => layer.forEach((id, i) => v.set(id, i + (R - layer.length) / 2));
  layers.forEach(spread);
  for (let sweep = 0; sweep < 4; sweep++) {
    for (const layer of sweep % 2 ? [...layers].reverse() : layers) {
      const mean = new Map(layer.map((id) => {
        const others = near.get(id).filter((o) => u.get(o) !== u.get(id));
        return [id, others.length ? others.reduce((sum, o) => sum + v.get(o), 0) / others.length : v.get(id)];
      }));
      layer.sort((a, b) => mean.get(a) - mean.get(b) || ids.indexOf(a) - ids.indexOf(b));
      spread(layer);
    }
  }
  return { u, v, layers, L: layers.length, R };
}

// Cell and node sizes for one arrangement of nodes on a grid.
function fit(cells, orientation, width, height, gap, extra, clear, word, apart) {
  const at = Object.values(cells);
  const nx = Math.max(...at.map((c) => c[0])) + 1;
  const ny = Math.max(...at.map((c) => c[1])) + 1;
  const cw = Math.min(width / nx, 200);
  const ch = Math.min(height / ny, 170);
  // the longest word of a name gets its room out of the gap, so no name breaks inside a word
  const across = orientation === 'row' ? Math.max(gap, apart?.x ?? 0) : gap;
  const w = Math.floor(clamp(Math.max(cw - across, Math.min(word, cw - Math.max(10, clear))), MIN, MAX_W));
  const h = Math.floor(clamp(ch - Math.max(32, clear, orientation === 'column' ? apart?.y ?? 0 : 0), MIN, MAX_H)) + extra;
  return { cells, orientation, nx, ny, cw, ch, w, h, fits: cw - w >= 10 && ch - h >= 12, roomy: w >= 60 && cw - w >= 24 && ch - h >= 24 };
}

function arrange(d, width, height, only, clear, word, keep, apart) {
  const tall = width <= height;
  const order = only ? [only] : tall ? ['column', 'row'] : ['row', 'column'];
  const gap = Math.max(d.links.some((l) => l.label) ? 44 : 32, clear);
  const extra = d.nodes.some((n) => n.tag) ? 12 : 0;
  const make = (orientation, along) => {
    const cells = {};
    for (const n of d.nodes) {
      const [u, v] = along(n);
      cells[n.id] = orientation === 'row' ? [u, v] : [v, u];
    }
    return fit(cells, orientation, width, height, gap, extra, clear, word, apart);
  };

  const options = [];
  let rank;
  if (d.nodes[0].at) {
    for (const o of order) options.push(make(o, (n) => n.at));
  } else {
    rank = ranks(d);
    // Long chains fold back and forth like a snake when one line does not fit.
    for (let bands = 1; d.links.length && bands <= 3; bands++) {
      const per = Math.ceil(rank.L / bands);
      if (bands > 1 && per < 2) break;
      for (const o of order) {
        options.push(make(o, (n) => {
          const k = Math.floor(rank.u.get(n.id) / per);
          const p = rank.u.get(n.id) % per;
          return [k % 2 ? per - 1 - p : p, k * rank.R + rank.v.get(n.id)];
        }));
      }
    }
  }
  // Rows that snake back and forth, keeping neighbours in `list` next to each other.
  const snake = (orientation, list, cols = Math.ceil(Math.sqrt(list.length))) => {
    return make(orientation, (n) => {
      const i = list.indexOf(n.id);
      const row = Math.floor(i / cols);
      const col = row % 2 ? cols - 1 - (i % cols) : i % cols;
      return orientation === 'row' ? [col, row] : [row, col];
    });
  };
  const sorted = rank ? rank.layers.flat() : d.nodes.map((n) => n.id);
  if (rank && d.zones.length) {
    let list = sorted;
    for (const z of d.zones) {
      const first = list.findIndex((id) => z.nodes.includes(id));
      list = [...list.slice(0, first), ...list.filter((id) => z.nodes.includes(id)), ...list.slice(first).filter((id) => !z.nodes.includes(id))];
    }
    for (const o of order) options.push(snake(o, list));
  }

  // a name is drawn whole: where the arrangements above are too tight for the longest word, try every grid
  const whole = (o) => o.w >= word - 2;
  if (word && !d.nodes[0].at) {
    const tried = options.length ? options.filter((o) => o.fits) : [snake(only ?? (tall ? 'column' : 'row'), sorted)];
    if (!tried.some(whole)) {
      for (const o of order) for (let cols = 2; cols < sorted.length; cols++) options.push(snake(o, sorted, cols));
    }
  }

  // a zone frame must not take in nodes that are not its own
  const intruders = (o) => d.zones.reduce((sum, z) => {
    const xs = z.nodes.map((id) => o.cells[id][0]);
    const ys = z.nodes.map((id) => o.cells[id][1]);
    return sum + Object.entries(o.cells).filter(([id, [x, y]]) => !z.nodes.includes(id)
      && x > Math.min(...xs) - 0.6 && x < Math.max(...xs) + 0.6 && y > Math.min(...ys) - 0.6 && y < Math.max(...ys) + 0.6).length;
  }, 0);
  // turning against the shape of the space has to buy clearly bigger nodes
  const score = (o) => 2 * o.w + o.h + (o.orientation === order[0] ? 40 : 0);
  const least = Math.min(...options.filter((o) => o.fits).map(intruders));
  let fitting = options.filter((o) => o.fits && intruders(o) === least);
  if (fitting.some(whole)) fitting = fitting.filter(whole);
  // the arrangement on screen stays while it fits, so a board that grows or shrinks stays the same picture
  const kept = keep && fit(keep.cells, keep.orientation, width, height, gap, extra, clear, word, apart);
  if (kept?.fits && !(intruders(kept) > least) && (whole(kept) || !fitting.some(whole))) return kept;
  const best = fitting.find((o) => o.roomy) ?? fitting.sort((a, b) => score(b) - score(a))[0];
  if (best) return best;

  // Nothing else fits (or no links yet): a compact grid.
  const grid = d.nodes[0].at ? options[0] : snake(only ?? (tall ? 'column' : 'row'), sorted);
  // shortcut: a box too small for MIN nodes shrinks them to 44 px, give the board more room if that shows.
  grid.w = Math.min(grid.w, Math.max(44, Math.floor(grid.cw - 6)));
  grid.h = Math.min(grid.h, Math.max(44, Math.floor(grid.ch - 6)));
  return grid;
}

const rect = (c, w, h, pad = 0) => ({ x0: c.x - w / 2 - pad, y0: c.y - h / 2 - pad, x1: c.x + w / 2 + pad, y1: c.y + h / 2 + pad });
const inside = (r, [x, y]) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
const overlaps = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

function hits([ax, ay], [bx, by], r) {
  let t0 = 0;
  let t1 = 1;
  for (const [p, q] of [[ax - bx, ax - r.x0], [bx - ax, r.x1 - ax], [ay - by, ay - r.y0], [by - ay, r.y1 - ay]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t);
    else t1 = Math.min(t1, t);
  }
  return t0 < t1;
}

const lengths = (points) => points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));

/** Point at fraction `t` of a polyline, with the unit direction there. */
export function along(points, t) {
  const len = lengths(points);
  let left = len.reduce((a, b) => a + b, 0) * t;
  let i = 0;
  while (i < len.length - 1 && left > len[i]) left -= len[i++];
  const [a, b] = [points[i], points[i + 1]];
  const k = len[i] ? left / len[i] : 0;
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dx: len[i] ? (b[0] - a[0]) / len[i] : 1, dy: len[i] ? (b[1] - a[1]) / len[i] : 0 };
}

const samples = (points, step = STEP) => {
  const total = lengths(points).reduce((a, b) => a + b, 0);
  const n = Math.max(2, Math.ceil(total / step));
  return Array.from({ length: n + 1 }, (_, i) => along(points, i / n));
};

// Straight and one or two 45-degree bends, centre to centre.
function simpleRoutes(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const flip = Math.abs(dy) > Math.abs(dx);
  const [main, cross] = flip ? [dy, dx] : [dx, dy];
  const A = [a.x, a.y];
  const B = [b.x, b.y];
  if (Math.abs(cross) < 1 || Math.abs(Math.abs(main) - Math.abs(cross)) < 1) return [[A, B]];
  const d = Math.abs(cross) * Math.sign(main);
  const point = (m, from) => (flip ? [from[0], from[1] + m] : [from[0] + m, from[1]]);
  const lead = (main - d) / 2;
  return [
    [A, point(lead, A), point(-lead, B), B],
    [A, point(d - main, B), B],
    [A, point(main - d, A), B],
  ];
}

// The samples of the links routed so far, in buckets: `near(x, y, see)` calls `see` on those within LANE.
function bucket(used) {
  const cells = new Map();
  const key = (i, j) => (i + 2) * 4096 + j + 2;
  for (const q of used) {
    const k = key(Math.floor(q.x / 8), Math.floor(q.y / 8));
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(q);
  }
  return (x, y, see) => {
    const i = Math.floor(x / 8);
    const j = Math.floor(y / 8);
    for (let a = i - 1; a <= i + 1; a++) {
      for (let b = j - 1; b <= j + 1; b++) {
        for (const q of cells.get(key(a, b)) ?? []) if (Math.hypot(q.x - x, q.y - y) < LANE) see(q);
      }
    }
  };
}

const parallel = (q, dx, dy) => Math.abs(q.dx * dy - q.dy * dx) < 0.25;

// How many spots of a drawn link lie along another. Links with a shared end node may share the part that starts there.
function stacked({ from, to, points }, near) {
  const dots = samples(points, 2);
  const others = new Map();
  dots.forEach((p, i) => near(p.x, p.y, (q) => {
    if (!others.has(q.link)) others.set(q.link, { from: q.from, to: q.to, by: new Set(), on: new Set() });
    const other = others.get(q.link);
    other.by.add(i);
    if (parallel(q, p.dx, p.dy)) other.on.add(i);
  }));
  let count = 0;
  for (const other of others.values()) {
    const shared = (id) => id === other.from || id === other.to;
    // the index where the trunk from one end stops
    const trunk = (i, way) => {
      for (let k = 0; k < 4 && !other.by.has(i); k++) i += way;
      while (other.by.has(i)) i += way;
      return i;
    };
    const lo = shared(from) ? trunk(0, 1) : 0;
    const hi = shared(to) ? trunk(dots.length - 1, -1) : dots.length - 1;
    for (let i = lo, run = 0; i <= hi; i++) {
      run = other.on.has(i) ? run + 1 : 0;
      if (run === 3) count += 3;
      else if (run > 3) count++;
    }
  }
  return count;
}

// Grid search with 8 directions and turns of 45 degrees only, for links the simple shapes can't make.
function search(a, goal, blocked, used, width, height, taboo, step) {
  const i0 = Math.ceil((2 - a.x) / step);
  const j0 = Math.ceil((2 - a.y) / step);
  const cols = Math.floor((width - 2 - a.x) / step) - i0 + 1;
  const rows = Math.floor((height - 2 - a.y) / step) - j0 + 1;
  if (cols < 1 || rows < 1) return null;
  const pos = (cell) => [a.x + (i0 + (cell % cols)) * step, a.y + (j0 + Math.floor(cell / cols)) * step];
  const cost = new Float64Array(cols * rows * 8).fill(Infinity);
  const prev = new Int32Array(cols * rows * 8).fill(-1);
  const heap = [];
  const push = (f, g, state) => {
    let i = heap.push([f, g, state]) - 1;
    for (let up = (i - 1) >> 1; i > 0 && heap[up][0] > f; i = up, up = (i - 1) >> 1) [heap[i], heap[up]] = [heap[up], heap[i]];
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (!heap.length) return top;
    heap[0] = last;
    for (let i = 0; ;) {
      let low = 2 * i + 1;
      if (low >= heap.length) return top;
      if (low + 1 < heap.length && heap[low + 1][0] < heap[low][0]) low++;
      if (heap[low][0] >= heap[i][0]) return top;
      [heap[i], heap[low]] = [heap[low], heap[i]];
      i = low;
    }
  };
  const start = -j0 * cols - i0;
  for (let d = 0; d < 8; d++) { cost[start * 8 + d] = 0; push(0, 0, start * 8 + d); }
  const gx = (goal.x0 + goal.x1) / 2;
  const gy = (goal.y0 + goal.y1) / 2;
  while (heap.length) {
    const [, g, state] = pop();
    if (g > cost[state]) continue;
    const cell = Math.floor(state / 8);
    const dir = state % 8;
    if (inside(goal, pos(cell))) {
      const path = [];
      for (let s = state; s >= 0; s = prev[s]) path.unshift(pos(Math.floor(s / 8)));
      // keep only the bends
      return path.filter((p, i) => i === 0 || i === path.length - 1
        || Math.abs((p[0] - path[i - 1][0]) - (path[i + 1][0] - p[0])) > 0.1
        || Math.abs((p[1] - path[i - 1][1]) - (path[i + 1][1] - p[1])) > 0.1);
    }
    for (const turn of [0, -1, 1]) {
      const d = (dir + turn + 8) % 8;
      const [sx, sy] = DIRS[d];
      const i = (cell % cols) + sx;
      const j = Math.floor(cell / cols) + sy;
      if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
      const next = j * cols + i;
      const [x, y] = pos(next);
      if (blocked.some((r) => inside(r, [x, y]))) continue;
      const crowded = used.some((q) => Math.abs(q.x - x) < 4 && Math.abs(q.y - y) < 4);
      const c = g + (sx && sy ? Math.SQRT2 : 1) + (turn ? 2 : 0) + (crowded ? 1.5 : 0) + (taboo(x, y, sx, sy) ? 12 : 0);
      if (c >= cost[next * 8 + d]) continue;
      cost[next * 8 + d] = c;
      prev[next * 8 + d] = state;
      const hx = Math.abs(gx - x) / step;
      const hy = Math.abs(gy - y) / step;
      push(c + Math.max(hx, hy) + 0.41 * Math.min(hx, hy), c, next * 8 + d);
    }
  }
  return null;
}

// Moves a polyline sideways by `o`, keeping the corners mitred.
function shift(points, o) {
  if (!o) return points;
  const normals = points.slice(1).map((p, i) => {
    const dx = p[0] - points[i][0];
    const dy = p[1] - points[i][1];
    const len = Math.hypot(dx, dy) || 1;
    return [-dy / len, dx / len];
  });
  return points.map((p, i) => {
    const a = normals[Math.max(0, i - 1)];
    const b = normals[Math.min(i, normals.length - 1)];
    const k = o / Math.max(0.3, 1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

// Cuts off the part of a polyline that starts inside `r`.
function trim(points, r) {
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = [points[i], points[i + 1]];
    if (inside(r, b)) continue;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.min(
      dx > 0 ? (r.x1 - a[0]) / dx : dx < 0 ? (r.x0 - a[0]) / dx : 1,
      dy > 0 ? (r.y1 - a[1]) / dy : dy < 0 ? (r.y0 - a[1]) / dy : 1,
    );
    return [[a[0] + dx * t, a[1] + dy * t], ...points.slice(i + 1)];
  }
  return points;
}

// The way of one pair of nodes, centre to centre. `drawn` gives the lines a way is drawn as (one per twin).
function route(link, nodes, w, h, used, width, height, side, drawn, tight) {
  const a = nodes[link.from];
  const b = nodes[link.to];
  const near = bucket(used);
  const cost = (points) => drawn(points).reduce((sum, line) => sum + stacked(line, near), 0);
  const goal = rect(b, w / 2, h / 2);
  const own = [rect(a, w, h), goal];
  // where the search should not run along a link: anywhere but under its own two boxes and the trunk beside a shared node
  const trunks = new Map([link.from, link.to].map((id) => [id, rect(nodes[id], w, h, 24)]));
  const taboo = (x, y, sx, sy) => {
    if (own.some((r) => inside(r, [x, y]))) return false;
    const unit = sx && sy ? Math.SQRT1_2 : 1;
    let found = false;
    near(x, y, (q) => {
      found ||= parallel(q, sx * unit, sy * unit) && ![q.from, q.to].some((id) => trunks.has(id) && inside(trunks.get(id), [x, y]));
    });
    return found;
  };
  let best;
  let straight;
  // 10 px from boxes it doesn't belong to (plus the room a twin needs beside it), 5 px where no way allows that.
  // Boxes nearer than 10 px leave no such way: there, 1 px, searched on a grid fine enough to find the gap.
  const tries = [[10 + side, STEP], [5, STEP], ...(tight ? [[1, STEP / 2]] : [])];
  for (const [pad, step] of tries) {
    const blocked = Object.keys(nodes).filter((id) => id !== link.from && id !== link.to).map((id) => rect(nodes[id], w, h, pad));
    const open = (pts) => !blocked.some((r) => pts.slice(1).some((p, i) => hits(pts[i], p, r)));
    const clear = simpleRoutes(a, b).filter(open);
    straight ??= clear[0];
    // the first way that lies on no link: a simple one, then any way round, then a simple one moved aside
    for (const ways of [
      () => [...clear].sort((p, q) => p.length - q.length),
      () => [search(a, goal, blocked, used, width, height, taboo, step)].filter(Boolean),
      () => [6, -6, 12, -12, 18, -18].flatMap((o) => clear.map((pts) => shift(pts, o))).filter(open),
    ]) {
      for (const points of ways()) {
        const count = cost(points);
        if (!count) return points;
        if (!best || count < best.count) best = { points, count };
      }
    }
  }
  // shortcut: a box too small for the diagram keeps the way that overlaps least, or goes straight when boxes touch.
  return best?.points ?? straight ?? simpleRoutes(a, b)[0];
}

/** The free w by h spot nearest to a link, no farther than `reach` from it, or undefined. */
export function freeSpot(points, w, h, width, height, ok, reach) {
  const dots = samples(points);
  // only the part of the board within reach of the link, on the same 2 px grid
  const from = (half, least) => half + Math.max(0, Math.floor((least - reach - half) / 2) * 2);
  const xs = dots.map((q) => q.x);
  const ys = dots.map((q) => q.y);
  const right = Math.min(width - w / 2, Math.max(...xs) + reach);
  const bottom = Math.min(height - h / 2, Math.max(...ys) + reach);
  let best;
  for (let y = from(h / 2, Math.min(...ys)); y <= bottom; y += 2) {
    for (let x = from(w / 2, Math.min(...xs)); x <= right; x += 2) {
      let far = Infinity;
      for (const q of dots) far = Math.min(far, Math.hypot(q.x - x, q.y - y));
      if (far <= reach && !(far >= best?.far) && ok(x, y)) best = { x, y, far };
    }
  }
  return best;
}

// The boxes of the arrow heads board.js draws on a link: at its end, one more behind for one way, one at its start for both ways.
export function headBoxes(points, { both, oneWay }) {
  const at = (t, sign, back) => {
    const p = along(points, t);
    const [dx, dy] = [p.dx * sign, p.dy * sign];
    const [x, y] = [p.x - dx * back, p.y - dy * back];
    const xs = [x, x - dx * 7 - dy * 5, x - dx * 7 + dy * 5];
    const ys = [y, y - dy * 7 + dx * 5, y - dy * 7 - dx * 5];
    return { x0: Math.min(...xs) - 1.5, y0: Math.min(...ys) - 1.5, x1: Math.max(...xs) + 1.5, y1: Math.max(...ys) + 1.5 };
  };
  return [at(1, 1, 0), ...(oneWay ? [at(1, 1, 6)] : []), ...(both ? [at(0, -1, 0)] : [])];
}

// The boxes a link's text can take: on one line, or on two split where the longer one is shortest.
function shapes(text, measure) {
  const sized = (lines) => ({ text: lines.join('\n'), w: Math.ceil(Math.max(...lines.map(measure))) + 8, h: 2 + 15 * lines.length });
  const words = text.split(' ');
  const two = words.slice(1).map((_, i) => sized([words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])).sort((a, b) => a.w - b.w);
  return [sized([text]), ...two.slice(0, 1)];
}

const boxAt = (x, y, { w, h }) => ({ x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 });

// A spot for a link's label, off nodes, other labels and arrow heads. In this order: on or right beside the link
// on one line, then on two, then farther off where it is still nearest its own link, and only then across another link.
// A `twin` (one of several labelled links between two nodes) is nearest its own link wherever it goes.
function labelSpot(link, sizes, boxes, taken, used, width, height, reach, twin) {
  const others = used.filter((q) => q.link !== link);
  const mine = used.filter((q) => q.link === link);
  const from = (list, x, y) => list.reduce((min, q) => Math.min(min, Math.hypot(q.x - x, q.y - y)), Infinity);
  const own = (x, y) => from(mine, x, y) + (twin ? 4 : 0) <= from(others, x, y);
  const free = (box) => !boxes.some((r) => overlaps(box, r)) && !taken.some((r) => overlaps(box, r));
  const crossed = (box) => others.some((q) => inside(box, [q.x, q.y]));
  const done = (x, y, size, across) => ({ x: round(x), y: round(y), ...size, across, box: boxAt(x, y, size) });
  // the usual places: along the link and beside it
  const usual = (size, across, offs = [0, 1, -1, 2, -2]) => {
    let best = null;
    for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]) {
      const p = along(link.points, t);
      for (const off of offs) {
        // beside the line: far enough that the box clears it
        const aside = off * (Math.abs(p.dy) * (size.w / 2 + 3) + Math.abs(p.dx) * (size.h / 2 + 3));
        const x = clamp(p.x - (off ? p.dy * aside : 0), size.w / 2, width - size.w / 2);
        const y = clamp(p.y + (off ? p.dx * aside : 0), size.h / 2, height - size.h / 2);
        const box = boxAt(x, y, size);
        if (!free(box) || (!across && crossed(box)) || (twin && !own(x, y))) continue;
        const cost = Math.abs(off) + Math.abs(t - 0.5) * 2 + (across && crossed(box) ? 3 : 0);
        if (!best || cost < best.cost) best = { cost, x, y };
      }
    }
    return best && done(best.x, best.y, size, across);
  };
  const near = (size, far, across) => {
    // past the usual distance a label must not be nearer another link than its own
    const ok = (x, y) => free(boxAt(x, y, size)) && (across || !crossed(boxAt(x, y, size))) && ((far <= reach && !twin) || own(x, y));
    const spot = freeSpot(link.points, size.w, size.h, width, height, ok, far);
    return spot && done(spot.x, spot.y, size, across);
  };
  for (const across of [false, true]) {
    const beside = (size) => () => usual(size, across);
    const close = (size) => () => near(size, reach, across);
    for (const step of [
      ...(twin ? [...sizes.map((size) => () => usual(size, across, [0, 1, -1])), ...sizes.map(beside), ...sizes.map(close)] : sizes.flatMap((size) => [beside(size), close(size)])),
      ...sizes.map((size) => () => near(size, reach * 2, across)),
    ]) {
      const spot = step();
      if (spot) return spot;
    }
  }
  return null;
}

// Places every label. One that finds no clean spot goes first on the next try; the best try stays.
function labelSpots(wanted, links, boxes, fixed, used, width, height, reach, measure, twins) {
  let order = wanted.map((l, i) => i).filter((i) => wanted[i].label);
  const sizes = new Map(order.map((i) => [i, shapes(String(wanted[i].label), measure)]));
  let best;
  for (let tries = 0; tries < 4; tries++) {
    const taken = [...fixed];
    const spots = new Map();
    for (const i of order) {
      const spot = labelSpot(links[i], sizes.get(i), boxes, taken, used, width, height, reach, twins.has(pair(wanted[i])));
      spots.set(i, spot);
      if (spot) taken.push(spot.box);
    }
    const bad = order.filter((i) => !spots.get(i) || spots.get(i).across);
    const cost = bad.reduce((sum, i) => sum + (spots.get(i) ? 1 : 100), 0);
    if (!best || cost < best.cost) best = { cost, spots };
    if (!bad.length) break;
    order = [...bad, ...order.filter((i) => !bad.includes(i))];
  }
  for (const [i, spot] of best.spots) if (spot) links[i].label = { x: spot.x, y: spot.y, w: spot.w, h: spot.h, text: spot.text };
}

// The pairs of nodes that have several links between them, one of them labelled at least.
function bunches(links) {
  const by = new Map();
  for (const l of links) by.set(pair(l), [...(by.get(pair(l)) ?? []), l]);
  return new Map([...by].filter(([, list]) => list.length > 1 && list.some((l) => l.label)));
}

// A return pair reads well 10 px apart when each label touches its own arrow and is clearly nearer to it.
function readsClose(list, drawn) {
  if (list.length !== 2 || list[0].from === list[1].from) return false;
  const dots = drawn.map((l) => samples(l.points, 2));
  return drawn.every(({ label }, i) => {
    if (!list[i].label) return true;
    if (!label) return false;
    const gap = (q) => Math.hypot(Math.max(0, Math.abs(q.x - label.x) - label.w / 2), Math.max(0, Math.abs(q.y - label.y) - label.h / 2));
    const far = (some) => Math.min(...some.map((q) => Math.hypot(q.x - label.x, q.y - label.y)));
    return dots[i].some((q) => gap(q) <= 4) && far(dots[i]) + 6 <= far(dots[1 - i]);
  });
}

// How far apart the arrows from `a` to `b` stand so each can carry its label. Labels beside a flat arrow stack
// whole; beside a steep one they only clear the next arrow and take turns along it.
function spacing(list, a, b, w, h, measure) {
  const long = Math.hypot(b.x - a.x, b.y - a.y);
  const [ux, uy] = [Math.abs(b.x - a.x) / long, Math.abs(b.y - a.y) / long];
  const room = (uy * w + ux * h - 12) / (list.length - 1); // the outer arrows still meet their nodes
  const free = long - ux * w - uy * h - 18; // of an arrow, beside its head
  const need = list.filter((l) => l.label).map((l) => {
    const [one, two = one] = shapes(String(l.label), measure);
    const size = (uy > ux ? one.w / 2 + 6 <= room : one.w <= free) ? one : two;
    return uy * (size.w / 2 + 6) + ux * (size.h + 3);
  });
  return Math.max(10, Math.min(room, Math.max(22, ...need))); // 22: heads stay apart
}

/**
 * @param {object} diagram
 * @param {{width: number, height: number, extra?: string[][], orientation?: 'row'|'column', clear?: number}} size
 *   `extra` links are routed but never move nodes; `drop` pairs of the diagram are left out of `links`; `orientation` is otherwise chosen from the box; `clear` is the least gap between nodes.
 *   `word` is the width the longest word of a name needs; links stop outside the rings of `ringed` nodes.
 *   `keep` is an earlier result's `cells` and `orientation`, used again while it fits; `badges` are the texts under nodes.
 *   `measure` gives the drawn width of a link label's line.
 * @returns {{orientation: 'row'|'column', cells: Object<string, number[]>, nodeSize: number, nodeHeight: number,
 *   nodes: Object<string, {x: number, y: number}>,
 *   links: {from: string, to: string, points: number[][], label: {x: number, y: number, w: number, h: number, text: string}|null, drawn?: boolean}[],
 *   zones: {id: string, x: number, y: number, width: number, height: number}[]}}
 */
export function layout(diagram, options) {
  const d = normalise(diagram);
  const { drop = [] } = options;
  // dropped links still place the nodes, but take no room among the links
  const shown = d.links.filter((l) => !drop.some(([a, b]) => a === l.from && b === l.to));
  const bunched = bunches(shown);
  const close = draw(d, shown, bunched, options);
  const reads = [...bunched.values()].every((list) => readsClose(list, list.map((l) => close.links[shown.indexOf(l)])));
  return reads ? close : draw(d, shown, bunched, { ...options, orientation: close.orientation }, true);
}

function draw(d, shown, bunched, { width, height, extra = [], orientation: only, clear = 0, word = 0, ringed = [], keep, badges = {}, measure = (text) => text.length * 6.8 }, wide) {
  // zone frames need room for their name above the nodes
  const inset = d.zones.length ? { x: 8, top: 18, bottom: 6 } : { x: 0, top: 0, bottom: 0 };
  const inW = width - 2 * inset.x;
  const inH = height - inset.top - inset.bottom;
  // standing apart, the nodes leave a flat arrow room for its label, and a steep one room for labels in turn
  const apart = wide && {
    x: 24 + Math.max(...[...bunched.values()].flat().map((l) => (l.label ? Math.min(...shapes(String(l.label), measure).map((s) => s.w)) : 0))),
    y: 20 + 18 * Math.max(...[...bunched.values()].map((list) => list.length)),
  };
  const { cells, orientation, nx, ny, cw, ch, w, h: full } = arrange(d, inW, inH, only, clear, word, keep, apart);
  let h = full;
  const nodes = {};
  for (const [id, [gx, gy]] of Object.entries(cells)) {
    nodes[id] = {
      x: Math.round(inset.x + (inW - nx * cw) / 2 + (gx + 0.5) * cw),
      y: Math.round(inset.top + (inH - ny * ch) / 2 + (gy + 0.5) * ch),
    };
  }

  // Badges stay inside the board. The cells stay: the rows move up, then together, by the few px that are missing.
  const badged = Object.keys(nodes).filter((id) => String(badges[id] ?? ''));
  if (badged.length) {
    for (const id of badged) {
      const half = Math.ceil(String(badges[id]).length * 3.5 + 3);
      nodes[id].x = clamp(nodes[id].x, half, Math.max(half, width - half));
    }
    const rows = [...new Set(Object.values(nodes).map((n) => n.y))].sort((a, b) => a - b);
    const missing = Math.ceil(rows.at(-1) + h / 2 + HANG - height);
    if (missing > 0) {
      // 9 px above the top row is for a node's corner marks
      const up = rows.length > 1 ? Math.min(missing, Math.max(0, Math.floor(rows[0] - h / 2 - Math.max(9, inset.top)))) : missing;
      const each = rows.length > 1 ? (missing - up) / (rows.length - 1) : 0;
      for (const n of Object.values(nodes)) n.y -= Math.round(up + each * rows.indexOf(n.y));
      if (each) h = Math.max(44, Math.min(h, Math.floor(ch - each) - 2));
    }
    // a badge keeps 2 px from a node below: the nodes get lower where the rows are too near for that
    for (const id of badged) {
      const reach = w / 2 + Math.ceil(String(badges[id]).length * 3.5 + 3) + 2;
      for (const n of Object.values(nodes)) {
        if (n.y > nodes[id].y && Math.abs(n.x - nodes[id].x) < reach) h = Math.max(44, Math.min(h, n.y - nodes[id].y - HANG - 1));
      }
    }
  }

  // where a link ends: outside the selection rings, or the stacked outline of a node with copies (top and right)
  const end = (id) => {
    const r = rect(nodes[id], w, h, ringed.includes(id) ? 8 : 1);
    if (!ringed.includes(id) && d.nodes.find((n) => n.id === id).count > 1) { r.x1 += 3; r.y0 -= 3; }
    // a link from below stops under the badge, so its arrow head shows
    if (String(badges[id] ?? '')) r.y1 = Math.max(r.y1, nodes[id].y + h / 2 + HANG);
    return r;
  };

  const wanted = [
    ...shown,
    ...extra.filter(([a, b]) => a !== b && nodes[a] && nodes[b]).map(([from, to]) => ({ from, to, drawn: true })),
  ];
  const routed = new Map(); // one route per pair of nodes, shared by its side-by-side links
  const used = [];
  const links = wanted.map((l) => {
    const key = pair(l);
    const twins = wanted.filter((o) => pair(o) === key);
    const spread = wide && bunched.has(key);
    const step = spread ? spacing(bunched.get(key), nodes[l.from], nodes[l.to], w, h, measure) : 10;
    // the line one twin is drawn as, for the pair's way `base`
    const lineOf = (base, o) => {
      const line = base.from === o.from ? base.points : [...base.points].reverse();
      // arrows that stand apart read in the order of the data: top to bottom, or left to right
      const [[ax, ay], [bx, by]] = [base.points[0], base.points.at(-1)];
      const order = spread && bx - ax < by - ay ? -1 : 1;
      const offset = (twins.indexOf(o) - (twins.length - 1) / 2) * step * order * (base.from === o.from ? 1 : -1);
      let points = trim(shift(line, offset), end(o.from));
      points = trim([...points].reverse(), end(o.to)).reverse();
      return { from: o.from, to: o.to, points: points.map(([x, y]) => [round(clamp(x, 0, width)), round(clamp(y, 0, height))]) };
    };
    if (!routed.has(key)) {
      const drawnAs = (points) => twins.map((o) => lineOf({ from: l.from, points }, o));
      routed.set(key, { from: l.from, points: route(l, nodes, w, h, used, width, height, (twins.length - 1) * step / 2, drawnAs, Math.min(cw - w, ch - h) < 10) });
    }
    const out = { ...lineOf(routed.get(key), l), label: null };
    if (l.drawn) out.drawn = true;
    used.push(...samples(out.points, 2).map((p) => ({ ...p, from: l.from, to: l.to, link: out })));
    return out;
  });

  // what a link label must stay off: nodes with their rings, copy counts and badges
  const boxes = d.nodes.flatMap((n) => {
    const c = nodes[n.id];
    const out = [rect(c, w, h, ringed.includes(n.id) ? 7 : 1)];
    if (n.count > 1) out.push({ x0: c.x + w / 2 + 2 - 7 * String(n.count).length - 8, y0: c.y - h / 2 - 9, x1: c.x + w / 2 + 12, y1: c.y - h / 2 + 12 });
    const badge = String(badges[n.id] ?? '');
    if (badge) out.push({ x0: c.x - badge.length * 3.5 - 6, y0: c.y + h / 2 - 3, x1: c.x + badge.length * 3.5 + 6, y1: c.y + h / 2 + HANG + 1 });
    return out;
  });
  const taken = [];
  const zones = d.zones.map((z) => {
    const member = z.nodes.map((id) => rect(nodes[id], w, h));
    const x = Math.max(1, Math.min(...member.map((r) => r.x0)) - 7);
    // high enough that the name stays clear of a selection ring under it
    const y = Math.max(1, Math.min(...member.map((r) => r.y0)) - 24);
    if (z.label) taken.push({ x0: x, y0: y, x1: x + z.label.length * 7 + 14, y1: y + 17 });
    return {
      id: z.id,
      x,
      y,
      width: Math.max(0, Math.min(width - 1, Math.max(...member.map((r) => r.x1)) + 7) - x), // 0 in a box not laid out yet
      height: Math.max(0, Math.min(height - 1, Math.max(...member.map((r) => r.y1)) + 6) - y),
    };
  });
  // an arrow head is never under a label
  boxes.push(...links.flatMap((l, i) => headBoxes(l.points, wanted[i])));
  labelSpots(wanted, links, boxes, taken, used, width, height, h / 2 + 20, measure, bunched);
  return { cells, orientation, nodeSize: w, nodeHeight: h, nodes, links, zones };
}
