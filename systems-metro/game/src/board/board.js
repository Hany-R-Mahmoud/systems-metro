// The diagram board: HTML nodes over one SVG layer for links and zones.
import { pieceSvg } from '../icons/pieces.js';
import { along, freeSpot, headBoxes, layout, normalise } from './layout.js';

const SVG = 'http://www.w3.org/2000/svg';
const MARKS = { right: 'M3 9l4 4 8-9', wrong: 'M4 4l10 10M14 4L4 14' };
const ARROWS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
const blank = () => ({ slots: {}, links: [], drop: [], selected: [], token: null, path: [], marks: {}, badges: {}, load: {}, off: [], lost: {}, counts: {}, settings: [], names: {}, locked: false });
const CUT = 44; // side of a Remove button
const TIE = 13; // a Remove button this far from every other link reads as its own link's
const AT = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9]; // where on a link to try a badge or a button
let boards = 0;
let ruler; // made at first use: node checks import this file without a page

// The board's own words. The shell replaces them by key with `setStrings`; board/ never imports play/.
const defaults = {
  'board.diagram': 'Diagram',
  'board.remove': 'Remove link {from} to {to}',
  'board.parts': 'Parts: {list}.',
  'board.links': 'Links: {list}.',
  'board.link': '{from} to {to}',
  'board.linkBoth': '{from} and {to} both ways',
  'board.linkOneWay': '{from} to {to} one way',
  'board.linkYours': '{from} to {to}, your link',
  'board.zone': 'Zone',
  'board.zoneHolds': '{zone} holds {list}.',
  'board.isOff': '{name} (off)',
  'board.empty': 'empty slot',
  'board.copies': '{n} copies',
  'board.setTo': 'set to {n}',
  'board.down': '{n} down',
  'board.selected': 'selected',
  'board.right': 'right',
  'board.wrong': 'wrong',
  'board.missed': 'missed',
  'board.off': 'off',
  'board.load': 'load {n} percent',
  'board.overload': 'load {n} percent, overloaded',
  'board.here': 'request is here',
};
let shell = {};

/** The shell's i18n replaces texts by key; these win over the defaults. */
export function setStrings(map) { shell = { ...shell, ...map }; }

const say = (key, vars = {}) => (shell[key] ?? defaults[key] ?? key).replace(/\{(\w+)\}/g, (all, name) => vars[name] ?? all);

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

// The walk stops short of the link's arrowhead, or the two of a one-way link.
function beforeHeads(points, room) {
  const total = points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
  const keep = Math.max(total * 0.3, total - room);
  const end = along(points, total ? keep / total : 0);
  let done = 0;
  const kept = points.filter((p, i) => {
    if (i) done += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]);
    return done < keep;
  });
  return [...kept, [end.x, end.y]];
}

// points every 2 px along a link, to ask how near a spot is to it
function trail(points) {
  const long = points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
  const n = Math.max(1, Math.ceil(long / 2));
  return Array.from({ length: n + 1 }, (_, i) => along(points, i / n));
}
const gapTo = (dots, { x, y }) => dots.reduce((min, q) => Math.min(min, Math.hypot(q.x - x, q.y - y)), Infinity);

// A Remove button never covers a node or another one: on its link if there is room, else the free spot nearest to it.
// It takes a part of its link that no other link passes near, leaning away from a twin if it has to.
function cutSpot(result, on, others, spots, width, height) {
  const r = CUT / 2;
  const free = ({ x, y }) => x >= r && y >= r && x <= width - r && y <= height - r
    && !Object.values(result.nodes).some((n) => Math.abs(x - n.x) < result.nodeSize / 2 + r && Math.abs(y - n.y) < result.nodeHeight / 2 + r)
    && !spots.some((q) => Math.abs(x - q.x) < CUT && Math.abs(y - q.y) < CUT);
  const tied = (p) => free(p) && gapTo(others, p) >= TIE;
  for (const lean of [0, 6, -6]) {
    for (const from of on) {
      const spot = { x: from.x - from.dy * lean, y: from.y + from.dx * lean };
      if (tied(spot)) return { ...spot, from };
    }
  }
  // the nearest spot off the link that passes `ok`, with the point of the link it hangs from
  const search = (froms, ok) => {
    let best = null;
    for (let y = r; y <= height - r; y += 4) {
      for (let x = r; x <= width - r; x += 4) {
        for (const from of froms) {
          const far = Math.hypot(from.x - x, from.y - y);
          if ((!best || far < best.far) && ok({ x, y })) best = { x, y, from, far };
        }
      }
    }
    return best;
  };
  // no room on a part of its own (a crossing): beside it, with the thin line from such a part
  const aside = search(on.filter((p) => gapTo(others, p) >= TIE), tied);
  if (aside && aside.far <= 60) return aside;
  const onLink = on.find(free);
  return onLink ? { x: onLink.x, y: onLink.y, from: onLink } : search(on, free);
}

// A static board is as tall as its drawing: moves everything up and returns that height.
function cropHeight(result) {
  const half = result.nodeHeight / 2;
  const ys = [
    ...Object.values(result.nodes).flatMap((n) => [n.y - half, n.y + half]),
    ...result.links.flatMap((l) => [...l.points.map((p) => p[1]), ...(l.label ? [l.label.y - l.label.h / 2 - 1, l.label.y + l.label.h / 2 + 1] : [])]),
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
 *   onNode?: (id: string, event: Event) => void, onLink?: (link: string[], event: Event) => void, label?: string,
 *   arrows?: boolean, keepOrientation?: boolean}} options `arrows: false` draws the player's links without heads;
 *   `keepOrientation` chooses row or column once, at mount.
 */
export function mountBoard(el, { diagram, slots, interactive = false, onNode, onLink, label, arrows = true, keepOrientation = false, keep } = {}) {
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
  let turn = keep?.orientation; // the orientation, once kept
  let drawnAt; // the last layout's input
  let kept; // the arrangement on screen, and the diagram it was made for

  function makeNode(id) {
    const press = pressable(id);
    const box = html(press ? 'button' : 'div', 'sm-board-node', layer);
    box.dataset.id = id;
    box.dataset.key = id;
    if (press) {
      box.type = 'button';
      box.dataset.gaAction = `node:${id}`;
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
    const set = state.settings.includes(id); // the number is a setting of this part, not how many of it there are
    item.count.textContent = lost ? `${Math.max(0, count - lost)}/${count}` : `${set ? '' : '×'}${count}`;
    item.count.hidden = count === 1 && !lost && !set;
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
      'is-stack': count > 1 && !set,
      'is-lost': lost > 0,
      'is-overload': load > 1,
      'has-load': load !== undefined,
    };
    for (const [name, on] of Object.entries(flags)) item.box.classList.toggle(name, Boolean(on));
    // only undo what the board set: a template may write aria-disabled itself
    if (state.locked && pressable(id)) item.box.setAttribute('aria-disabled', 'true');
    else if (item.box.classList.contains('is-locked')) item.box.removeAttribute('aria-disabled');
    item.box.classList.toggle('is-locked', Boolean(state.locked));
    if (pressable(id)) {
      item.box.setAttribute('aria-label', state.names[id] ?? [
        text,
        empty && say('board.empty'),
        node.tag,
        badge,
        (set || count !== 1) && say(set ? 'board.setTo' : 'board.copies', { n: count }),
        lost > 0 && say('board.down', { n: lost }),
        flags['is-selected'] && say('board.selected'),
        mark && say(`board.${mark}`),
        flags['is-off'] && say('board.off'),
        load !== undefined && say(load > 1 ? 'board.overload' : 'board.load', { n: Math.round(load * 100) }),
        flags['is-token'] && say('board.here'),
      ].filter(Boolean).join(', '));
    }
  }

  // the diagram's links that are drawn, in the order of the layout's `links`
  const wired = () => data.links.filter((l) => !state.drop.some(([a, b]) => a === l.from && b === l.to));

  const name = (id) => {
    const node = data.nodes.find((n) => n.id === id);
    return node ? face(node).text : id;
  };

  function describe() {
    const off = (text, isIt) => (isIt ? say('board.isOff', { name: text }) : text);
    const parts = [say('board.parts', { list: data.nodes.map((n) => off(face(n).text, isOff(n.id))).join(', ') })];
    const links = [
      ...wired().map((l) => `${say(l.both ? 'board.linkBoth' : l.oneWay ? 'board.linkOneWay' : 'board.link', { from: name(l.from), to: name(l.to) })}${l.label ? `, ${l.label}` : ''}`),
      ...state.links.map(([a, b]) => say('board.linkYours', { from: name(a), to: name(b) })),
    ];
    if (links.length) parts.push(say('board.links', { list: links.join('; ') }));
    for (const z of data.zones) parts.push(say('board.zoneHolds', { zone: off(z.label || say('board.zone'), state.off.includes(z.id)), list: z.nodes.map(name).join(', ') }));
    return parts.join(' ');
  }

  function drawZones(result) {
    result.zones.forEach((z, i) => {
      const off = state.off.includes(z.id);
      shape('rect', { class: off ? 'sm-board-zone is-off' : 'sm-board-zone', x: z.x, y: z.y, width: z.width, height: z.height, rx: 8 }, wires);
      if (off) shape('path', { class: 'sm-board-zone-cross', d: `M${z.x} ${z.y}l${z.width} ${z.height}m0 ${-z.height}l${-z.width} ${z.height}` }, wires);
      const text = html('span', 'sm-board-zone-name', texts);
      text.textContent = off ? say('board.isOff', { name: data.zones[i].label }) : data.zones[i].label;
      place(text, z.x + 6, z.y + 2);
    });
  }

  const drawn = (link) => state.links.some(([a, b]) => a === link.from && b === link.to);

  function drawLinks(result) {
    result.links.forEach((link, i) => {
      const spec = link.drawn ? {} : wired()[i];
      // links the walk needs but nobody drew are routed only for the path
      if (link.drawn && !drawn(link)) return;
      let heads = link.drawn && !arrows ? '' : head(link.points, 1, 1);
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
        text.textContent = link.label.text;
        place(text, link.label.x, link.label.y);
      }
    });
  }

  function drawPath(result, width, height) {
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
      ...Object.entries(result.nodes).map(([id, n]) => {
        const ring = state.selected.includes(id) ? 14 : 0;
        return box(n.x, n.y, result.nodeSize + ring, result.nodeHeight + ring);
      }),
      ...result.zones.map((z, i) => box(z.x + 6 + data.zones[i].label.length * 4, z.y + 10, data.zones[i].label.length * 8 + 40, 16)),
      ...result.links.flatMap((l) => (l.label ? [box(l.label.x, l.label.y, l.label.w, l.label.h)] : [])),
      ...result.links.flatMap((l, i) => {
        if (l.drawn || !wired()[i].oneWay) return [];
        const tip = l.points.at(-1);
        return [box(tip[0], tip[1], 26, 26)];
      }),
    ];
    const shown = result.links.filter((l) => !l.drawn || drawn(l) || steps.has(l));
    const trails = new Map(shown.map((l) => [l, trail(l.points)]));
    for (const [link, numbers] of steps) {
      const oneWay = !link.drawn && wired()[result.links.indexOf(link)].oneWay;
      const walk = line(link.drawn ? link.points : beforeHeads(link.points, oneWay ? 19 : 13));
      shape('path', { class: 'sm-board-edge is-walk', d: walk }, wires);
      shape('path', { class: 'sm-board-walk', d: walk }, wires);
      const others = shown.filter((l) => l !== link).flatMap((l) => trails.get(l));
      // one row of numbers, or more where the gap is narrower than the row
      const rows = [...new Set([1, 2, 3, 4].map((r) => Math.ceil(numbers.length / r)))].map((per) => {
        const lines = [];
        for (let i = 0; i < numbers.length; i += per) lines.push(numbers.slice(i, i + per).join(' '));
        return { text: lines.join('\n'), w: Math.max(15, ...lines.map((x) => x.length * 7)) + 11, h: 4 + 15 * lines.length };
      });
      const spotsFor = ({ w, h }) => {
        const on = AT.map((t) => along(link.points, t));
        // no free part on the link: the pill goes beside it
        const beside = [1, -1, 1.6, -1.6].flatMap((side) => on.slice(0, 5).map((p) => {
          const reach = side * (Math.abs(p.dy) * (w / 2 + 3) + Math.abs(p.dx) * (h / 2 + 3));
          return { x: p.x - p.dy * reach, y: p.y + p.dx * reach, off: Math.abs(reach) };
        }));
        return [...on, ...beside];
      };
      const fits = ({ x, y }, { w, h }) => x - w / 2 >= 0 && x + w / 2 <= width && y - h / 2 >= 0 && y + h / 2 <= height
        && !taken.some((q) => Math.abs(x - q.x) * 2 < q.w + w && Math.abs(y - q.y) * 2 < q.h + h);
      // its own line only: no other link runs under the pill, and one set beside is nearer its own than any other
      const own = (p, { w, h }) => !others.some((q) => Math.abs(q.x - p.x) <= w / 2 + 1 && Math.abs(q.y - p.y) <= h / 2 + 1)
        && (p.off === undefined || gapTo(others, p) > p.off);
      let best = null;
      for (const test of [(p, r) => fits(p, r) && own(p, r), fits]) {
        for (const row of rows) {
          const spot = spotsFor(row).find((p) => test(p, row));
          if (spot) { best = { ...spot, ...row }; break; }
        }
        if (best) break;
      }
      for (const row of best ? [] : rows) {
        const spot = freeSpot(link.points, row.w, row.h, width, height, (x, y) => fits({ x, y }, row), 60);
        if (spot) { best = { ...spot, ...row }; break; }
      }
      // shortcut: with no free spot at all the pill sits on the middle of its link, held inside the board.
      if (!best) {
        const mid = along(link.points, 0.5);
        const row = rows.at(-1);
        best = { ...row, x: Math.min(width - row.w / 2, Math.max(row.w / 2, mid.x)), y: Math.min(height - row.h / 2, Math.max(row.h / 2, mid.y)) };
      }
      taken.push(box(best.x, best.y, best.w, best.h));
      const pill = html('span', 'sm-board-step', texts);
      pill.textContent = best.text;
      place(pill, best.x, best.y);
    }
  }

  function drawCuts(result, width, height) {
    const wanted = new Set();
    const spots = [];
    const shown = result.links.filter((l) => !l.drawn || drawn(l));
    const trails = new Map(onLink ? shown.map((l) => [l, trail(l.points)]) : []);
    for (const link of onLink && state.interactive !== false ? result.links : []) {
      if (!link.drawn || !drawn(link)) continue;
      const { from, to } = link;
      const key = JSON.stringify([from, to]);
      wanted.add(key);
      let button = cuts.get(key);
      if (!button) {
        button = html('button', 'sm-board-cut', layer);
        button.type = 'button';
        button.dataset.key = key;
        button.dataset.gaAction = `link:${from}:${to}`;
        button.addEventListener('click', (event) => onLink([from, to], event));
        cuts.set(key, button);
      }
      button.setAttribute('aria-label', say('board.remove', { from: name(from), to: name(to) }));
      const on = AT.map((t) => along(link.points, t));
      const spot = cutSpot(result, on, shown.filter((l) => l !== link).flatMap((l) => trails.get(l)), spots, width, height);
      // shortcut: a box with no free 44 px leaves the link without a button (Backspace in `connect` still removes).
      button.hidden = !spot;
      if (!spot) continue;
      spots.push(spot);
      place(button, spot.x, spot.y);
      // off its link: a thin line says which one it removes
      if (Math.hypot(spot.x - spot.from.x, spot.y - spot.from.y) > 7) {
        shape('path', { class: 'sm-board-leader', d: line([[spot.x, spot.y], [spot.from.x, spot.from.y]]) }, wires);
      }
    }
    for (const [key, button] of cuts) {
      if (wanted.has(key)) continue;
      button.remove();
      cuts.delete(key);
    }
  }

  const buttons = () => [...layer.querySelectorAll('button')];

  /** The button an arrow goes to from `from`: the nearest one that way, by place. */
  function neighbour(from, way) {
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
    return best?.to;
  }

  // the arrows can pass a link's remove button by; such a one gets a Tab stop of its own
  let stranded = new Set();
  function findStranded() {
    const all = buttons();
    const nodes = all.filter((b) => !b.classList.contains('sm-board-cut'));
    if (nodes.length === all.length) return new Set();
    const seen = new Set(nodes);
    for (const from of seen) { // a Set also visits what is added on the way
      for (const way of Object.values(ARROWS)) {
        const to = neighbour(from, way);
        if (to) seen.add(to);
      }
    }
    return new Set(all.filter((b) => !seen.has(b)));
  }

  function setCurrent(button) {
    if (stranded.has(button)) return;
    current = button?.dataset.key ?? null;
    for (const b of buttons()) b.tabIndex = b === button || stranded.has(b) ? 0 : -1;
  }

  // what the layout needs to know about the drawing: copies and the longest word of a name
  function shaped() {
    ruler ??= document.createElement('canvas').getContext('2d');
    ruler.font = `12px ${getComputedStyle(root).fontFamily}`;
    const words = data.nodes.flatMap((n) => String(face(n).text).split(/\s+/));
    return {
      diagram: { ...data, nodes: data.nodes.map((n) => ({ ...n, count: state.counts[n.id] ?? n.count })) },
      word: Math.ceil(Math.max(...words.map((w) => ruler.measureText(w).width))) + 6,
      measure: (text) => ruler.measureText(text).width,
    };
  }

  function render() {
    const width = root.clientWidth || 358;
    const hadFocus = root.contains(document.activeElement);
    const known = [...wired().map((l) => [l.from, l.to]), ...state.links];
    const walked = state.path.slice(1).map((b, i) => [state.path[i], b])
      .filter(([a, b]) => !known.some(([x, y]) => (x === a && y === b) || (x === b && y === a)));
    let height = selfSized ? (width < 480 ? Math.max(width + 1, 360) : 479) : root.clientHeight || 360;
    const { diagram, word, measure } = shaped();
    const made = JSON.stringify([data.nodes.map((n) => [n.id, n.at]), data.links.map((l) => [l.from, l.to]), data.zones.map((z) => z.nodes)]);
    drawnAt = { width, height, orientation: turn, clear: onLink ? CUT + 2 : 0, word, measure, ringed: [...state.selected], badges: { ...state.badges }, drop: [...state.drop], keep: kept?.made === made ? kept : keep };
    const result = layout(diagram, { ...drawnAt, extra: [...state.links, ...walked] });
    drawnAt.orientation = root.dataset.orientation = result.orientation;
    // a box not laid out yet says nothing about the shape
    if (keepOrientation && root.clientWidth) turn = result.orientation;
    if (root.clientWidth && (selfSized || root.clientHeight)) kept = { made, cells: result.cells, orientation: result.orientation };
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
      const { label } = items.get(node.id);
      box.classList.remove('is-tight');
      box.classList.toggle('is-tight', label.scrollWidth > label.clientWidth);
      // too low for its picture and its texts: the picture goes, so a badge under the node covers no text
      const { tag } = items.get(node.id);
      const last = tag.hidden ? label : tag;
      box.classList.remove('is-low');
      box.classList.toggle('is-low', last.offsetTop + last.offsetHeight > box.clientHeight - 1);
    }

    wires.replaceChildren();
    texts.replaceChildren();
    wires.setAttribute('viewBox', `0 0 ${width} ${height}`);
    drawZones(result);
    drawLinks(result);
    drawPath(result, width, height);
    drawCuts(result, width, height);

    const at = result.nodes[state.token];
    token.hidden = !at;
    if (at) {
      // the token hangs 9 px off a corner of its node, inside the board: the first corner that hides no arrow head
      const heads = result.links.flatMap((l, i) => (l.drawn && !(drawn(l) && arrows) ? [] : headBoxes(l.points, l.drawn ? {} : wired()[i])));
      const spots = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => [
        Math.min(width - 9, Math.max(9, at.x + sx * result.nodeSize / 2)),
        Math.min(height - 9, Math.max(9, at.y + sy * result.nodeHeight / 2)),
      ]);
      const [x, y] = spots.find(([x, y]) => !heads.some((q) => x - 9 < q.x1 && x + 9 > q.x0 && y - 9 < q.y1 && y + 9 > q.y0)) ?? spots[0];
      token.style.transform = `translate(${x}px, ${y}px)`;
    }

    const all = buttons();
    description.textContent = describe();
    if (all.length) {
      root.setAttribute('role', 'group');
      root.setAttribute('aria-label', label ?? say('board.diagram'));
      root.setAttribute('aria-describedby', description.id);
    } else {
      root.setAttribute('role', 'img');
      root.setAttribute('aria-label', label ? `${label}. ${description.textContent}` : description.textContent);
      root.removeAttribute('aria-describedby');
    }

    stranded = findStranded();
    setCurrent(all.find((b) => b.dataset.key === current && !stranded.has(b)) ?? all.find((b) => !stranded.has(b)));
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
    const to = neighbour(from, way);
    if (!to) return;
    setCurrent(to);
    to.focus();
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
    arrangement: () => kept && { cells: kept.cells, orientation: kept.orientation },
    /** Routes of `links` as this board would draw them (not for a static board, which crops). */
    routes: (links) => layout(shaped().diagram, { ...drawnAt, extra: links }).links.filter((l) => l.drawn),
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
