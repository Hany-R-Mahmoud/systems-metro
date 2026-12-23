// The diagram area. Lead B's mountBoard can replace the drawing here later; the template only
// relies on this function's shape and on [data-node] elements inside `el`.
const NS = 'http://www.w3.org/2000/svg';
const NODE_H = 76;

function svg(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  parent?.append(node);
  return node;
}

// Column (or row) of each node: longest path from a source.
function depths(nodes, links) {
  const depth = Object.fromEntries(nodes.map((n) => [n.id, 0]));
  for (let pass = 1; pass < nodes.length; pass++) {
    for (const { from, to } of links) {
      if (from in depth && to in depth) depth[to] = Math.max(depth[to], Math.min(depth[from] + 1, nodes.length - 1));
    }
  }
  return depth;
}

// slots: { nodeId: { kind: 'count'|'toggle', min, max } }
// state: { nodeId: { value, note, stats, empty, selected, locked } }
// onLayout(detailed): true when the area is big enough to list every part's stats on its node.
export function mountDiagram(el, { diagram, slots, interactive, onPick, onLayout }) {
  const root = svg('svg', { class: 'bul-svg', role: 'group', 'aria-label': 'System diagram' }, el);
  const links = diagram.links ?? [];
  const lines = links.map(() => svg('line', { class: 'bul-link' }, root));
  const depth = depths(diagram.nodes, links);
  const layers = [];
  for (const node of diagram.nodes) (layers[depth[node.id]] ??= []).push(node);
  const rows = layers.filter(Boolean);
  // Authored `at: [column, row]` positions win when every node has one.
  const placed = diagram.nodes.every((n) => n.at);
  const low = [0, 1].map((i) => Math.min(...diagram.nodes.map((n) => n.at?.[i] ?? 0)));
  const span = [0, 1].map((i) => Math.max(...diagram.nodes.map((n) => n.at?.[i] ?? 0)) - low[i] + 1);
  const views = {};
  let state = {};
  let detailed = false;

  for (const node of rows.flat()) {
    const slot = slots[node.id];
    const g = svg('g', { class: 'bul-node', 'data-node': node.id }, root);
    if (slot && interactive) {
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', slot.kind === 'toggle' ? 'button' : 'spinbutton');
      g.setAttribute('aria-label', node.label);
      if (slot.kind !== 'toggle') {
        g.setAttribute('aria-valuemin', slot.min);
        g.setAttribute('aria-valuemax', slot.max);
      }
      g.addEventListener('click', () => onPick(node.id));
      g.addEventListener('focus', () => onPick(node.id));
    } else {
      g.classList.add('bul-fixed');
    }
    views[node.id] = {
      node, slot, g,
      rect: svg('rect', { rx: 10 }, g),
      title: svg('text', { class: 'bul-title' }, g),
      value: svg('text', { class: 'bul-value' }, g),
      note: svg('text', { class: 'bul-note' }, g),
      stats: svg('text', { class: 'bul-note' }, g),
    };
  }

  function title(view, width) {
    const words = view.node.label.split(' ');
    const two = words.length > 1 && view.node.label.length * 7.5 > width - 8;
    const half = Math.ceil(words.length / 2);
    const parts = two ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [view.node.label];
    view.title.replaceChildren(...parts.map((part, i) => {
      const span = svg('tspan', { x: width / 2, y: view.slot ? 17 + i * 14 : (two ? 34 : 42) + i * 16 });
      span.textContent = part;
      return span;
    }));
    return parts.length;
  }

  function paint() {
    for (const view of Object.values(views)) {
      const { slot, g, value, note } = view;
      const s = state[view.node.id];
      if (!slot || !s) continue;
      value.textContent = s.value;
      note.textContent = s.note;
      view.stats.replaceChildren(...s.stats.map((line, i) => {
        const span = svg('tspan', { x: view.rect.getAttribute('width') / 2, y: 82 + i * 14 });
        span.textContent = line;
        return span;
      }));
      g.setAttribute('aria-description', [...s.stats, s.note].filter(Boolean).join(', '));
      g.classList.toggle('bul-empty', s.empty);
      g.classList.toggle('bul-selected', s.selected);
      view.stats.style.display = detailed ? '' : 'none';
      if (slot.kind === 'toggle') g.setAttribute('aria-pressed', String(!s.empty));
      else {
        g.setAttribute('aria-valuenow', s.count);
        g.setAttribute('aria-valuetext', s.value);
      }
      g.setAttribute('aria-disabled', String(s.locked));
    }
  }

  function layout() {
    const width = el.clientWidth;
    const height = el.clientHeight;
    if (!width || !height) return;
    root.setAttribute('viewBox', `0 0 ${width} ${height}`);
    // Room is kept under the last node for its minus and plus controls.
    const room = height - 50;
    const widest = Math.max(...rows.map((r) => r.length));
    const fits = (cols, count) => width / cols >= 70 && room / count >= NODE_H + 6;
    const down = fits(widest, rows.length) && (!fits(rows.length, widest) || height > width * 0.8);
    const cols = placed ? span[0] : down ? widest : rows.length;
    const w = Math.min(160, width / cols - 8);
    const stack = placed ? span[1] : down ? rows.length : widest;
    const extra = Math.max(0, ...Object.values(state).map((s) => s.stats.length)) * 14;
    detailed = width >= 500 && stack * (NODE_H + extra + 46) <= height;
    const tallOf = (view) => NODE_H + (detailed && view.slot ? extra : 0);
    const high = detailed ? NODE_H + extra : NODE_H;
    // Rows reach both ends of the room, which leaves the widest gaps for the controls.
    const spreadY = (fraction, count) => {
      const i = fraction * count - 0.5;
      return count > 1 ? high / 2 + 3 + (i * (room - high - 3)) / (count - 1) : room / 2;
    };
    const at = {};
    rows.forEach((row, i) => row.forEach((node, j) => {
      const along = (i + 0.5) / rows.length;
      const across = (j + 0.5) / row.length;
      const x = placed ? ((node.at[0] - low[0] + 0.5) / span[0]) * width : (down ? across : along) * width;
      const y = placed ? spreadY((node.at[1] - low[1] + 0.5) / span[1], span[1])
        : spreadY(down ? along : across, down ? rows.length : row.length);
      at[node.id] = { x, y };
      const view = views[node.id];
      view.g.setAttribute('transform', `translate(${x - w / 2} ${y - tallOf(view) / 2})`);
      view.rect.setAttribute('width', w);
      view.rect.setAttribute('height', tallOf(view));
      const count = title(view, w);
      view.value.setAttribute('x', w / 2);
      view.value.setAttribute('y', count > 1 ? 53 : 46);
      view.note.setAttribute('x', w / 2);
      view.note.setAttribute('y', 68);
    }));
    links.forEach(({ from, to }, i) => {
      if (!at[from] || !at[to]) return;
      for (const [name, v] of Object.entries({ x1: at[from].x, y1: at[from].y, x2: at[to].x, y2: at[to].y })) {
        lines[i].setAttribute(name, v);
      }
    });
    paint();
    onLayout?.(detailed);
  }

  const observer = new ResizeObserver(layout);
  observer.observe(el);

  return {
    getState: () => state,
    setState(next) { state = next; paint(); },
    destroy() { observer.disconnect(); root.remove(); },
  };
}
