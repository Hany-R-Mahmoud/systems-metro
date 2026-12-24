// `place`: put pieces from the tray into the open platforms of a diagram.
import { bindView, plain } from '../answer.js';
import { mountFrame, markIcon } from '../frame.js';
import { makeMover } from '../drag.js';
import { addStrings, text } from '../strings.js';
import { mountBoard } from '../../board/board.js';
import { pieceSvg } from '../../icons/pieces.js';

addStrings({
  'place.platform': 'Platform {n}',
  'place.empty': '{slot}, empty',
  'place.filled': '{slot}: {piece}',
  'place.left': '{n} left',
  'place.tile': '{piece}, {n} left',
  'place.tray': 'Pieces',
  'place.board': 'Diagram with open platforms',
  'place.chosen': '{slot} chosen. Now choose a piece.',
  'place.need': 'Fill every platform first.',
  'place.rightPiece': 'right piece: {piece}',
  'place.numbered': 'Number {n}, {name}',
});

const make = (tag, className, content) => {
  const node = document.createElement(tag);
  node.className = className;
  if (content !== undefined) node.textContent = content;
  if (tag === 'button') node.type = 'button';
  return node;
};

export function mount(el, { family, view, case: c, onSubmit }) {
  const bound = bindView({ ...family, view }, c);
  const bad = (path, message) => { throw new Error(`family ${family.family} case ${c.id}: view.${path}: ${message}`); };
  if (!bound.diagram?.nodes?.some((n) => n.slot)) bad('diagram.nodes', 'needs at least one slot');
  if (!bound.tiles?.length) bad('tiles', 'needs a list of tiles');

  const tiles = new Map(bound.tiles.map((t) => [t.id, { id: t.id, piece: t.piece, label: t.label ?? t.id, count: t.count }]));
  const names = new Map();
  const nodes = bound.diagram.nodes.map((n) => {
    if (!n.slot) return n;
    names.set(n.id, n.label || text('place.platform', { n: names.size + 1 }));
    return { ...n, label: names.get(n.id) };
  });
  const slots = [...names.keys()];
  const wrapped = bound.flags.length > 0;

  let placed = {}; // slot id → tile id; key order is the order of the moves
  let chosen = null; // an empty platform tapped before a piece
  let marks = {};
  let key = null;
  let locked = false;
  let mover = null;

  const frame = mountFrame(el, { bound, onRun: () => submit() });
  const root = frame.work.parentElement;
  root.classList.add('sm-place');
  const list = make('div', 'sm-place-tiles');
  list.dataset.group = 'tray';
  list.setAttribute('role', 'group');
  list.setAttribute('aria-label', text('place.tray'));
  frame.trayEl.append(list);

  const tray = [...tiles.values()].map((tile) => {
    const node = make('button', 'sm-place-tile');
    node.dataset.tile = tile.id;
    node.dataset.gaAction = `item:${tile.id}`;
    const left = make('span', 'sm-place-left');
    node.append(...(tile.piece ? [pieceSvg(tile.piece)] : []), make('span', 'sm-place-name', tile.label), left);
    list.append(node);
    return { tile, node, left };
  });

  const hints = new Map(); // slot id → the small right piece beside a wrong one
  const numbers = new Map(); // slot id → the number it shares with its row in the list
  let board;
  try {
    board = mountBoard(frame.work, {
      diagram: { ...bound.diagram, nodes },
      interactive: slots,
      keepOrientation: true,
      label: text('place.board'),
      onNode(id) {
        if (locked) return;
        if (mover.picked() !== null || placed[id]) return mover.press(`slot:${id}`);
        choose(chosen === id ? null : id);
        if (chosen) frame.announce(text('place.chosen', { slot: names.get(id) }));
      },
    });
  } catch (error) {
    frame.destroy();
    throw error;
  }
  const spot = (id) => ({ id: `slot:${id}`, el: board.nodeEl(id), external: true });

  function slotNames() {
    return Object.fromEntries(slots.map((id) => {
      const tile = tiles.get(placed[id]);
      const slot = names.get(id);
      let label = tile ? text('place.filled', { slot, piece: tile.label }) : text('place.empty', { slot });
      if (marks[id]) label += `, ${text(marks[id] === 'right' ? 'play.right' : 'play.wrong')}`;
      if (hints.has(id)) label += `, ${text('place.rightPiece', { piece: hints.get(id).textContent })}`;
      return [id, numbers.has(id) ? text('place.numbered', { n: numbers.get(id), name: label }) : label];
    }));
  }

  // the mover leaves its classes on a platform that stops being a source or target
  function tidySlots() {
    for (const id of slots) {
      const node = board.nodeEl(id);
      if (!placed[id] || locked) node.classList.remove('sm-play-source', 'sm-play-picked');
      if (locked) node.classList.remove('sm-play-target');
    }
  }

  function draw(settle) {
    board.setState({
      slots: Object.fromEntries(slots.map((id) => [id, tiles.get(placed[id]) ?? null])),
      selected: chosen ? [chosen] : [],
      marks,
      locked,
      names: slotNames(),
    });
    tidySlots();
    for (const { tile, node, left } of tray) {
      const n = Math.max(0, tile.count - Object.values(placed).filter((t) => t === tile.id).length);
      left.textContent = text('place.left', { n });
      node.classList.toggle('is-used', n === 0);
      node.setAttribute('aria-label', text('place.tile', { piece: tile.label, n }));
      node.setAttribute('aria-disabled', String(n === 0 || locked));
    }
    const full = slots.every((id) => placed[id]);
    frame.setReady(full ? { ready: true } : { ready: false, message: text('place.need') });
    const node = settle && board.nodeEl(settle);
    if (node) {
      node.classList.remove('sm-place-settle');
      void node.offsetWidth; // restarts the animation
      node.classList.add('sm-place-settle');
    }
  }

  function choose(id) {
    if (chosen === id) return;
    chosen = id;
    draw();
  }

  // `to` is a slot id, or null for the tray
  function move(source, to) {
    const [kind, id] = source.split(':');
    const from = kind === 'slot' ? id : null;
    const tile = from ? placed[from] : id;
    if (!tile || from === to) return;
    const old = placed[to];
    if (from) delete placed[from];
    if (to) {
      delete placed[to];
      if (old && from) placed[from] = old; // swap; a piece from the tray sends the old one back instead
      placed[to] = tile;
    }
    chosen = null;
    draw(to);
    mover.refresh();
  }

  const fromBoard = () => Boolean(mover?.picked()?.startsWith('slot:'));
  mover = makeMover({
    root,
    sources: () => (locked ? [] : [
      ...tray.map(({ tile, node }) => ({ id: `tray:${tile.id}`, el: node })),
      ...slots.filter((id) => placed[id]).map(spot),
    ]),
    // the tray only takes pieces off the board, so tapping a second tray piece picks that one instead
    targets: () => (locked ? [] : [...slots.map(spot), ...(fromBoard() ? [{ id: 'tray', el: list, external: true }] : [])]),
    onPick(id) {
      if (id !== null) choose(null);
      if (!id?.startsWith('slot:')) list.classList.remove('sm-play-target');
    },
    onDrop(source, target) {
      if (target !== null) move(source, target === 'tray' ? null : target.slice('slot:'.length));
    },
    onBack() {
      const last = Object.keys(placed).pop();
      if (locked || !last) return;
      const { label } = tiles.get(placed[last]);
      move(`slot:${last}`, null);
      frame.announce(text('play.removed', { name: label }));
    },
    announce: frame.announce,
  });

  // a platform was chosen first: the tapped piece goes straight there, before the mover can pick it up
  list.addEventListener('click', (event) => {
    const node = event.target.closest('button');
    if (locked || chosen === null || !node || node.getAttribute('aria-disabled') === 'true') return;
    event.stopPropagation();
    const slot = chosen;
    frame.announce(text('play.moved', { name: tiles.get(node.dataset.tile).label, target: names.get(slot) }));
    move(`tray:${node.dataset.tile}`, slot);
  }, true);
  // a tap on the tray between the pieces
  list.addEventListener('click', (event) => {
    if (!event.target.closest('button') && fromBoard()) mover.press('tray');
  });
  root.addEventListener('keydown', (event) => { if (event.key === 'Escape') choose(null); });

  // where a chip would cover something, every right answer goes into this list under the board instead
  const under = make('ul', 'sm-place-key');
  under.hidden = true;
  under.setAttribute('aria-hidden', 'true'); // each platform's own name already says its right piece
  frame.work.after(under);

  // each hint takes the first side of its platform that is on the board and clear of everything drawn on it
  function fitHints() {
    const box = frame.work.getBoundingClientRect();
    const taken = [...frame.work.querySelectorAll('.sm-board-node, .sm-board-link-name, .sm-board-mark')].map((n) => n.getBoundingClientRect());
    for (const path of frame.work.querySelectorAll('.sm-board-link')) {
      const origin = path.ownerSVGElement.getBoundingClientRect();
      for (let at = 0, end = path.getTotalLength(); at <= end; at += 6) {
        const p = path.getPointAtLength(at);
        taken.push(new DOMRect(origin.x + p.x - 2, origin.y + p.y - 2, 4, 4));
      }
    }
    for (const [id, hint] of hints) {
      const node = board.nodeEl(id);
      const n = node.getBoundingClientRect();
      const { width: w, height: h } = hint.getBoundingClientRect();
      const [cx, cy] = [n.x + (n.width - w) / 2, n.y + (n.height - h) / 2];
      const below = [cx, n.bottom + 3];
      const above = [cx, n.top - h - 10];
      const right = [n.right + 12, cy];
      const left = [n.left - w - 12, cy];
      const sides = box.width > box.height ? [below, above, right, left] : [right, left, below, above];
      const free = ([x, y]) => x >= box.left && y >= box.top && x + w <= box.right && y + h <= box.bottom
        && !taken.some((t) => x < t.right && x + w > t.left && y < t.bottom && y + h > t.top);
      const found = sides.find(free);
      if (!found) return false;
      const [x, y] = found;
      Object.assign(hint.style, { left: `${x - n.left - node.clientLeft}px`, top: `${y - n.top - node.clientTop}px` });
      taken.push(new DOMRect(x, y, w, h));
    }
    return true;
  }

  const sizeHint = (id, hint) => {
    const n = board.nodeEl(id).getBoundingClientRect();
    // the right piece is drawn at the size of the platform it belongs on
    Object.assign(hint.style, { left: '0px', top: '0px', minWidth: `${n.width}px`, minHeight: `${n.height}px` });
  };

  function placeHints() {
    for (const node of root.querySelectorAll('.sm-place-no')) node.remove();
    numbers.clear();
    if (!hints.size) return;
    under.hidden = true;
    root.classList.remove('is-listed');
    board.setState({}); // drawn now at the full height, so the choice never depends on the last one
    for (const [id, hint] of hints) {
      board.nodeEl(id).append(hint);
      sizeHint(id, hint);
    }
    const fit = fitHints();
    under.replaceChildren(...(fit ? [] : [...hints].map(([id, hint]) => {
      // a filled platform no longer shows its name, so it and its row carry the same number
      const n = slots.indexOf(id) + 1;
      numbers.set(id, n);
      board.nodeEl(id).append(make('span', 'sm-place-no', String(n)));
      const row = make('li', 'sm-place-row');
      row.append(make('span', 'sm-place-no', String(n)), make('span', 'sm-place-where', names.get(id)), hint);
      return row;
    })));
    under.hidden = fit;
    root.classList.toggle('is-listed', !fit);
    if (fit) return;
    board.setState({ names: slotNames() });
    for (const [id, hint] of hints) sizeHint(id, hint); // the platforms may have shrunk to make room
  }

  // created after the board's observer, so it runs after the board has redrawn
  const observer = new ResizeObserver(() => placeHints());
  observer.observe(frame.work);

  function getAnswer() {
    return wrapped ? { parts: [{ ...placed }], flags: frame.getFlags() } : { ...placed };
  }

  function lock() {
    if (locked) return;
    mover.cancel();
    mover.refresh();
    locked = true;
    chosen = null;
    frame.lock();
    for (const { node } of tray) node.classList.remove('sm-play-source');
    list.classList.remove('sm-play-target');
    draw();
  }

  function submit() {
    if (locked || !slots.every((id) => placed[id])) return;
    const answer = getAnswer();
    lock();
    onSubmit(answer);
  }

  draw();
  mover.refresh();

  return {
    destroy() {
      observer.disconnect();
      mover.destroy();
      board.destroy();
      frame.destroy();
    },
    getAnswer,
    setAnswer(answer) {
      placed = { ...(wrapped ? answer.parts[0] : answer) };
      chosen = null;
      frame.setFlags(answer.flags);
      draw();
      mover.refresh();
    },
    submit,
    lock,
    replay(frames) {
      lock();
      const inSlots = Object.fromEntries(slots.map((id) => [id, tiles.get(placed[id]) ?? null]));
      return frame.replay(frames, { name: `${family.family}, case ${c.id}`, board: { slots: inSlots, keep: board.arrangement() } });
    },
    reveal(expected, result) {
      if (expected === undefined) { lock(); frame.judged(result); return; }
      key = plain(expected);
      const want = wrapped ? key.parts[0] : key;
      lock();
      marks = Object.fromEntries(slots.map((id) => [id, placed[id] === want[id] ? 'right' : placed[id] ? 'wrong' : 'missed']));
      for (const hint of hints.values()) hint.remove();
      hints.clear();
      under.replaceChildren();
      under.hidden = true;
      for (const id of slots) {
        const tile = tiles.get(want[id]);
        if (marks[id] === 'right' || !tile) continue;
        const hint = make('span', 'sm-place-hint');
        hint.dataset.tile = tile.id;
        hint.setAttribute('aria-hidden', 'true');
        hint.append(markIcon(true), ...(tile.piece ? [pieceSvg(tile.piece)] : []), make('span', '', tile.label));
        board.nodeEl(id).append(hint);
        hints.set(id, hint);
      }
      draw();
      placeHints();
      frame.markFlags(key.flags);
    },
  };
}
