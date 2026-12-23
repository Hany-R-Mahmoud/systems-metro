// The diagram board: HTML nodes over one SVG layer for links and zones.
import { pieceSvg } from '../icons/pieces.js';
import { along, layout, normalise } from './layout.js';

const SVG = 'http://www.w3.org/2000/svg';
const MARKS = { right: 'M3 9l4 4 8-9', wrong: 'M4 4l10 10M14 4L4 14' };
const ARROWS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
const blank = () => ({ slots: {}, links: [], selected: [], token: null, path: [], marks: {}, badges: {}, load: {}, off: [], lost: {}, counts: {} });
let boards = 0;

function html(tag, className, parent) {
  const node = document.createElement(tag);
  node.className = className;
  parent?.append(node);
  return node;
}

function shape(tag, attrs, parent) {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent?.append(node);
  return node;
}

const place = (node, x, y) => { node.style.left = `${x}px`; node.style.top = `${y}px`; };
const line = (points) => `M${points.map((p) => p.join(' ')).join('L')}`;

// Arrow head at fraction `t` of the link, pointing forwards (sign 1) or back (-1).
function head(points, t, sign, back = 0) {
  const p = along(points, t);
  const [dx, dy] = [p.dx * sign, p.dy * sign];
  const [x, y] = [p.x - dx * back, p.y - dy * back];
  return `M${x - dx * 7 - dy * 5} ${y - dy * 7 + dx * 5}L${x} ${y}L${x - dx * 7 + dy * 5} ${y - dy * 7 - dx * 5}`;
}

// A static board is as tall as its drawing: moves everything up and returns that height.
function cropHeight(result) {
  const half = result.nodeHeight / 2;
  const ys = [
    ...Object.values(result.nodes).flatMap((n) => [n.y - half, n.y + half]),
    ...result.links.flatMap((l) => [...l.points.map((p) => p[1]), ...(l.label ? [l.label.y - 9, l.label.y + 9] : [])]),
    ...result.zones.flatMap((z) => [z.y, z.y + z.height]),
  ];
  const top = Math.floor(Math.min(...ys)) - 12;
  for (const n of Object.values(result.nodes)) n.y -= top;
  for (const l of result.links) {
    for (const p of l.points) p[1] -= top;
    if (l.label) l.label.y -= top;
  }
  for (const z of result.zones) z.y -= top;
  return Math.ceil(Math.max(...ys)) + 12 - top;
}

/**
 * @param {HTMLElement} el empty box; its size is the board's, except for a static board, which sets its own height
 * @param {{diagram: object, slots?: object, interactive?: boolean|string[],
 *   onNode?: (id: string, event: Event) => void, onLink?: (link: string[], event: Event) => void, label?: string}} options
 */
export function mountBoard(el, { diagram, slots, interactive = false, onNode, onLink, label } = {}) {
  const state = { diagram: structuredClone(diagram), ...blank(), slots: structuredClone(slots ?? {}), interactive: structuredClone(interactive) };
  let data = normalise(state.diagram);
  const pressable = (id) => state.interactive === true || (Array.isArray(state.interactive) && state.interactive.includes(id));
  // fixed at mount, so a template locking its board does not make it jump
  const selfSized = !interactive;

  const root = html('div', selfSized ? 'sm-board is-static' : 'sm-board');
  const wires = shape('svg', { class: 'sm-board-wires', 'aria-hidden': 'true', focusable: 'false' }, root);
  const texts = html('div', 'sm-board-texts', root);
  texts.setAttribute('aria-hidden', 'true');
  const layer = html('div', 'sm-board-nodes', root);
  const token = html('span', 'sm-board-token', root);
  token.setAttribute('aria-hidden', 'true');
  const description = html('p', 'sm-board-sr', root);
  description.id = `sm-board-description-${++boards}`;

  const items = new Map(); // node id → parts
  const cuts = new Map(); // player link → button
  let current = null; // key of the one button in the tab order
  let size = '';

  function makeNode(id) {
    const press = pressable(id);
    const box = html(press ? 'button' : 'div', 'sm-board-node', layer);
    box.dataset.id = id;
    box.dataset.key = id;
    if (press) {
      box.type = 'button';
      box.addEventListener('click', (event) => onNode?.(id, event));
    }
    const item = { box };
    item.load = html('span', 'sm-board-load', box);
    item.fill = html('span', 'sm-board-fill', item.load);
    item.icon = html('span', 'sm-board-icon', box);
    item.label = html('span', 'sm-board-label', box);
    item.tag = html('span', 'sm-board-tag', box);
    item.count = html('span', 'sm-board-count', box);
    item.warn = html('span', 'sm-board-warn', box);
    item.warn.textContent = '!';
    item.mark = html('span', 'sm-board-mark', box);
    item.badge = html('span', 'sm-board-badge', box);
    const cross = shape('svg', { class: 'sm-board-cross', viewBox: '0 0 10 10', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, box);
    shape('path', { d: 'M1 1L9 9M9 1L1 9', 'vector-effect': 'non-scaling-stroke' }, cross);
    items.set(id, item);
    return item;
  }

  // What a node shows: its own piece and label, or the tile standing in its slot.
  function face(node) {
    const tile = node.slot ? state.slots[node.id] : null;
    if (node.slot) return { piece: tile?.piece, text: tile ? String(tile.label) : node.label, empty: !tile };
    return { piece: node.piece, text: node.label, empty: false };
  }

  const isOff = (id) => state.off.includes(id) || data.zones.some((z) => state.off.includes(z.id) && z.nodes.includes(id));

  function updateNode(node) {
    const id = node.id;
    // `interactive` can change: a node turns into a button or back
    if (items.has(id) && (items.get(id).box.tagName === 'BUTTON') !== pressable(id)) {
      items.get(id).box.remove();
      items.delete(id);
    }
    const item = items.get(id) ?? makeNode(id);
    const { piece, text, empty } = face(node);
    if (item.icon.dataset.piece !== (piece ?? '')) {
      item.icon.replaceChildren(...(piece ? [pieceSvg(piece)] : []));
      item.icon.dataset.piece = piece ?? '';
    }
    item.label.textContent = text;
    item.tag.textContent = node.tag ?? '';
    item.tag.hidden = !node.tag;
    const count = state.counts[id] ?? node.count ?? 1;
    const lost = state.lost[id] ?? 0;
    item.count.textContent = lost ? `${Math.max(0, count - lost)}/${count}` : `×${count}`;
    item.count.hidden = count === 1 && !lost;
    const load = state.load[id];
    item.load.hidden = load === undefined;
    item.fill.style.width = `${Math.min(1, Math.max(0, load ?? 0)) * 100}%`;
    item.warn.hidden = !(load > 1);
    const badge = state.badges[id];
    item.badge.textContent = badge ?? '';
    item.badge.hidden = badge === undefined || badge === '';
    const mark = state.marks[id];
    item.mark.hidden = !MARKS[mark];
    if (item.mark.dataset.mark !== (mark ?? '')) {
      item.mark.dataset.mark = mark ?? '';
      item.mark.replaceChildren();
      if (MARKS[mark]) shape('path', { d: MARKS[mark] }, shape('svg', { viewBox: '0 0 18 18', 'aria-hidden': 'true' }, item.mark));
    }
    const flags = {
      'is-slot': node.slot,
      'is-empty': empty,
      'is-selected': state.selected.includes(id),
      'is-token': state.token === id,
      'is-off': isOff(id),
      'is-missed': mark === 'missed',
      'is-stack': count > 1,
      'is-lost': lost > 0,
      'is-overload': load > 1,
      'has-load': load !== undefined,
    };
    for (const [name, on] of Object.entries(flags)) item.box.classList.toggle(name, Boolean(on));
    if (pressable(id)) {
      item.box.setAttribute('aria-label', [
        text,
        empty && 'empty slot',
        node.tag,
        badge,
        count !== 1 && `${count} copies`,
        lost > 0 && `${lost} down`,
        flags['is-selected'] && 'selected',
        mark,
        flags['is-off'] && 'off',
        load !== undefined && `load ${Math.round(load * 100)} percent${load > 1 ? ', overloaded' : ''}`,
        flags['is-token'] && 'request is here',
      ].filter(Boolean).join(', '));
    }
  }

  const name = (id) => {
    const node = data.nodes.find((n) => n.id === id);
    return node ? face(node).text : id;
  };

  function describe() {
    const parts = [`Parts: ${data.nodes.map((n) => `${face(n).text}${isOff(n.id) ? ' (off)' : ''}`).join(', ')}.`];
    const links = [
      ...data.links.map((l) => `${name(l.from)} ${l.both ? 'and' : 'to'} ${name(l.to)}${l.both ? ' both ways' : ''}${l.oneWay ? ' one way' : ''}${l.label ? `, ${l.label}` : ''}`),
      ...state.links.map(([a, b]) => `${name(a)} to ${name(b)}, your link`),
    ];
    if (links.length) parts.push(`Links: ${links.join('; ')}.`);
    for (const z of data.zones) parts.push(`${z.label || 'Zone'}${state.off.includes(z.id) ? ' (off)' : ''} holds ${z.nodes.map(name).join(', ')}.`);
    return parts.join(' ');
  }

  function drawZones(result) {
    result.zones.forEach((z, i) => {
      const off = state.off.includes(z.id);
      shape('rect', { class: off ? 'sm-board-zone is-off' : 'sm-board-zone', x: z.x, y: z.y, width: z.width, height: z.height, rx: 8 }, wires);
      if (off) shape('path', { class: 'sm-board-zone-cross', d: `M${z.x} ${z.y}l${z.width} ${z.height}m0 ${-z.height}l${-z.width} ${z.height}` }, wires);
      const text = html('span', 'sm-board-zone-name', texts);
      text.textContent = off ? `${data.zones[i].label} (off)` : data.zones[i].label;
      place(text, z.x + 6, z.y + 2);
    });
  }

  const drawn = (link) => state.links.some(([a, b]) => a === link.from && b === link.to);

  function drawLinks(result) {
    result.links.forEach((link, i) => {
      const spec = link.drawn ? {} : data.links[i];
      // links the walk needs but nobody drew are routed only for the path
      if (link.drawn && !drawn(link)) return;
      let heads = head(link.points, 1, 1);
      if (spec.both) heads += head(link.points, 0, -1);
      if (spec.oneWay) heads += head(link.points, 1, 1, 6);
      if (link.drawn) {
        // the line colour can be white, so it always sits on ink
        shape('path', { class: 'sm-board-edge', d: line(link.points) + heads }, wires);
        shape('path', { class: 'sm-board-link is-drawn', d: line(link.points) + heads }, wires);
      } else {
        shape('path', { class: spec.dashed ? 'sm-board-link is-dashed' : 'sm-board-link', d: line(link.points) }, wires);
        shape('path', { class: 'sm-board-head', d: heads }, wires);
      }
      if (link.label) {
        const text = html('span', 'sm-board-link-name', texts);
        text.textContent = spec.label;
        place(text, link.label.x, link.label.y);
      }
    });
  }

  function drawPath(result) {
    const steps = new Map(); // link → step numbers, so a walk there and back shares one pill
    for (let i = 1; i < state.path.length; i++) {
      const [a, b] = [state.path[i - 1], state.path[i]];
      const link = result.links.find((l) => l.from === a && l.to === b) ?? result.links.find((l) => l.from === b && l.to === a);
      if (!link) continue;
      if (!steps.has(link)) steps.set(link, []);
      steps.get(link).push(i);
    }
    // boxes a pill must stay off: nodes (drawn above it) and link labels
    const box = (x, y, w, h) => ({ x, y, w, h });
    const taken = [
      ...Object.values(result.nodes).map((n) => box(n.x, n.y, result.nodeSize, result.nodeHeight)),
      ...result.zones.map((z, i) => box(z.x + 6 + data.zones[i].label.length * 4, z.y + 10, data.zones[i].label.length * 8 + 40, 16)),
      ...result.links.flatMap((l, i) => (l.label ? [box(l.label.x, l.label.y, String(data.links[i].label).length * 6.8 + 8, 16)] : [])),
    ];
    for (const [link, numbers] of steps) {
      shape('path', { class: 'sm-board-edge is-walk', d: line(link.points) }, wires);
      shape('path', { class: 'sm-board-walk', d: line(link.points) }, wires);
      const width = numbers.join(' ').length * 7 + 11;
      const free = (p) => !taken.some((q) => Math.abs(p.x - q.x) * 2 < q.w + width && Math.abs(p.y - q.y) * 2 < q.h + 17);
      const on = [0.5, 0.3, 0.7, 0.15, 0.85].map((t) => along(link.points, t));
      // a short link with a label has no free part: the pill goes beside it
      const beside = [1, -1, 2, -2].flatMap((side) => on.slice(0, 3).map((p) => ({ x: p.x - p.dy * side * 18, y: p.y + p.dx * side * 18 })));
      const spot = [...on, ...beside].find(free) ?? on[0];
      taken.push(box(spot.x, spot.y, width, 17));
      const pill = html('span', 'sm-board-step', texts);
      pill.textContent = numbers.join(' ');
      place(pill, spot.x, spot.y);
    }
  }

  function drawCuts(result) {
    const wanted = new Set();
    const spots = [];
    for (const link of onLink ? result.links : []) {
      if (!link.drawn || !drawn(link)) continue;
      const { from, to } = link;
      const key = JSON.stringify([from, to]);
      wanted.add(key);
      let button = cuts.get(key);
      if (!button) {
        button = html('button', 'sm-board-cut', layer);
        button.type = 'button';
        button.dataset.key = key;
        button.addEventListener('click', (event) => onLink([from, to], event));
        cuts.set(key, button);
      }
      button.setAttribute('aria-label', `Remove link ${name(from)} to ${name(to)}`);
      // the midpoint, or further along when two links cross there
      const tries = [0.5, 0.3, 0.7].map((t) => along(link.points, t));
      const spot = tries.find((p) => !spots.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 30)) ?? tries[0];
      spots.push(spot);
      place(button, spot.x, spot.y);
    }
    for (const [key, button] of cuts) {
      if (wanted.has(key)) continue;
      button.remove();
      cuts.delete(key);
    }
  }

  const buttons = () => [...layer.querySelectorAll('button')];

  function setCurrent(button) {
    current = button?.dataset.key ?? null;
    for (const b of buttons()) b.tabIndex = b === button ? 0 : -1;
  }

  function render() {
    const width = root.clientWidth || 358;
    const hadFocus = root.contains(document.activeElement);
    const known = [...data.links.map((l) => [l.from, l.to]), ...state.links];
    const walked = state.path.slice(1).map((b, i) => [state.path[i], b])
      .filter(([a, b]) => !known.some(([x, y]) => (x === a && y === b) || (x === b && y === a)));
    let height = selfSized ? (width < 480 ? Math.max(width + 1, 360) : 479) : root.clientHeight || 360;
    const result = layout(data, { width, height, extra: [...state.links, ...walked] });
    if (selfSized) {
      height = cropHeight(result);
      root.style.height = `${height}px`;
    }
    size = `${root.clientWidth}x${selfSized ? '' : root.clientHeight}`;

    for (const [id, item] of items) {
      if (data.nodes.some((n) => n.id === id)) continue;
      item.box.remove();
      items.delete(id);
    }
    root.classList.toggle('is-small', result.nodeSize < 72);
    for (const node of data.nodes) {
      updateNode(node);
      const { box } = items.get(node.id);
      const { x, y } = result.nodes[node.id];
      box.style.width = `${result.nodeSize}px`;
      box.style.height = `${result.nodeHeight}px`;
      place(box, x - result.nodeSize / 2, y - result.nodeHeight / 2);
    }

    wires.replaceChildren();
    texts.replaceChildren();
    wires.setAttribute('viewBox', `0 0 ${width} ${height}`);
    drawZones(result);
    drawLinks(result);
    drawPath(result);
    drawCuts(result);

    const at = result.nodes[state.token];
    token.hidden = !at;
    if (at) token.style.transform = `translate(${at.x - result.nodeSize / 2}px, ${at.y - result.nodeHeight / 2}px)`;

    const all = buttons();
    description.textContent = describe();
    if (all.length) {
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', label ?? 'Diagram');
      root.setAttribute('aria-describedby', description.id);
    } else {
      root.setAttribute('role', 'img');
      root.setAttribute('aria-label', label ? `${label}. ${description.textContent}` : description.textContent);
      root.removeAttribute('aria-describedby');
    }

    setCurrent(all.find((b) => b.dataset.key === current) ?? all[0]);
    // a removed or rebuilt part must not drop the keyboard user out of the board
    if (hadFocus && !root.contains(document.activeElement)) all.find((b) => b.dataset.key === current)?.focus();
  }

  function onKey(event) {
    const from = event.target.closest?.('button');
    if (!from) return;
    // a held key is still one press
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
    const way = ARROWS[event.key];
    if (!way || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    event.stopPropagation();
    const centre = (b) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
    const [x, y] = centre(from);
    let best = null;
    for (const to of buttons()) {
      const [tx, ty] = centre(to);
      const ahead = (tx - x) * way[0] + (ty - y) * way[1];
      if (to === from || ahead < 4) continue;
      const score = ahead + 2 * Math.abs((tx - x) * way[1] - (ty - y) * way[0]);
      if (!best || score < best.score) best = { to, score };
    }
    if (!best) return;
    setCurrent(best.to);
    best.to.focus();
  }
  const onFocus = (event) => { if (event.target.matches('button')) setCurrent(event.target); };
  root.addEventListener('keydown', onKey);
  root.addEventListener('focusin', onFocus);

  el.append(root);
  let observer;
  try {
    render();
    observer = new ResizeObserver(() => {
      if (`${root.clientWidth}x${selfSized ? '' : root.clientHeight}` !== size) render();
    });
    observer.observe(root);
  } catch (error) {
    root.remove();
    throw error;
  }

  return {
    getState: () => structuredClone(state),
    setState(partial) {
      const next = structuredClone(partial);
      const nextData = 'diagram' in next ? normalise(next.diagram) : data;
      for (const key of Object.keys(state)) if (key in next) state[key] = next[key];
      data = nextData;
      render();
    },
    nodeEl: (id) => items.get(id)?.box ?? null,
    /** Node id under a point in client coordinates, or null. */
    pointToNode(x, y) {
      for (const [id, { box }] of items) {
        const r = box.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return id;
      }
      return null;
    },
    destroy() {
      observer.disconnect();
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('focusin', onFocus);
      root.remove();
    },
  };
}
