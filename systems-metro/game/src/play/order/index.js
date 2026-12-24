// `order`: put step tiles on a stretch of metro track (docs/template-views.md section 5).
import { bindView, plain } from '../answer.js';
import { mountFrame, markIcon } from '../frame.js';
import { bringIntoView, makeMover } from '../drag.js';
import { addStrings, text } from '../strings.js';
import { pieceSvg } from '../../icons/pieces.js';

addStrings({
  'order.track': 'Your sequence',
  'order.tray': 'Tiles',
  'order.empty': 'Stop {n}, empty',
  'order.stop': 'Stop {n}: {name}',
  'order.marked': 'Stop {n}: {name}, {mark}',
  'order.placed': '{name} is at stop {n}.',
  'order.takeOut': 'Take out',
  'order.takeOutName': 'Take out {name}',
  'order.undone': 'Undone.',
  'order.needOne': 'Add at least one step first.',
  'order.key': 'Right order',
  'order.keyAny': 'Right steps, in any order',
  'order.missed': '{name}, missed',
});

const MAX = 12; // shortcut: with `repeat`, a sequence ends at 12 stops so the track still fits; a longer one needs a scrolling track

const make = (tag, className, content) => {
  const node = document.createElement(tag);
  node.className = className;
  if (tag === 'button') node.type = 'button';
  if (content !== undefined) node.textContent = content;
  return node;
};

// what of `want` is left after taking away `got`, each item once
function without(want, got) {
  const left = [...want];
  for (const id of got) {
    const i = left.indexOf(id);
    if (i >= 0) left.splice(i, 1);
  }
  return left;
}

function markPart(got, expected) {
  const want = plain(expected);
  const any = expected?.orderMatters === false;
  const left = [...want];
  const right = got.map((id, i) => {
    if (!any) return id === want[i];
    const k = left.indexOf(id);
    if (k >= 0) left.splice(k, 1);
    return k >= 0;
  });
  return { want, any, right, missed: without(want, got), ok: got.length === want.length && right.every(Boolean) };
}

export function mount(el, { family, view, case: c, onSubmit }) {
  const bound = bindView({ ...family, view }, c);
  const parts = bound.parts ?? [{}];
  const wrapped = bound.parts !== undefined || bound.flags.length > 0;
  const tilesOf = (i) => parts[i].tiles ?? bound.tiles;
  if (parts.some((_, i) => !tilesOf(i)?.length)) throw new Error(`family ${family.family}, case ${c.id}, at view.tiles: needs tiles`);

  let placed = parts.map(() => []);
  let history = [];
  let part = 0;
  let key = null; // per part, once revealed
  let locked = false;
  let mover = null;
  let said = null; // replaces the mover's next announcement
  let buttons = []; // tray buttons of the open part: { tile, el }

  const frame = mountFrame(el, { bound, onRun: () => submit(), onPart: (i) => show(i) });
  const root = frame.work.parentElement;
  root.classList.add('sm-order');

  const track = make('ol', 'sm-order-track');
  track.dataset.group = 'track';
  track.setAttribute('aria-label', text('order.track'));
  const tray = make('div', 'sm-order-tray');
  tray.dataset.group = 'tray';
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', text('order.tray'));
  const keyBox = make('div', 'sm-order-key');
  frame.work.append(track);
  frame.trayEl.append(tray, keyBox);

  const byId = (id) => tilesOf(part).find((t) => t.id === id);
  const face = (button, tile) => {
    if (tile.piece) button.append(pieceSvg(tile.piece));
    button.append(make('span', 'sm-order-label', tile.label));
  };
  const stopButton = (i) => track.querySelectorAll('button')[i];
  const inside = () => root.contains(document.activeElement);

  function buildTray() {
    buttons = tilesOf(part).map((tile) => {
      const button = make('button', 'sm-order-tile');
      button.dataset.tile = tile.id;
      button.dataset.gaAction = `item:${tile.id}`;
      face(button, tile);
      button.append(make('span', 'sm-order-out', text('order.takeOut')));
      // a tap sends the tile to the next free stop; while a placed tile is held, the mover takes it back instead
      button.addEventListener('click', (e) => {
        if (locked || mover.picked() !== null) return;
        e.stopPropagation();
        append(tile.id, button);
      });
      return { tile, el: button };
    });
    tray.replaceChildren(...buttons.map((b) => b.el));
  }

  // a used tile leaves an empty spot, so the others don't move under the finger
  function syncTray() {
    const held = mover?.picked();
    const heldTile = held?.startsWith('seq:') ? placed[part][Number(held.slice(4))] : null;
    for (const { tile, el: button } of buttons) {
      const used = !bound.repeat && placed[part].includes(tile.id);
      const home = used && tile.id === heldTile;
      button.disabled = used && !home;
      button.classList.toggle('sm-order-used', used && !home);
      button.classList.toggle('sm-order-home', home);
      if (home) button.setAttribute('aria-label', text('order.takeOutName', { name: tile.label }));
      else button.removeAttribute('aria-label');
      if (locked) button.setAttribute('aria-disabled', 'true');
    }
  }

  function drawTrack(settle) {
    const marked = key?.[part];
    const items = placed[part].map((id, i) => {
      const tile = byId(id);
      const button = make('button', 'sm-order-tile');
      button.dataset.tile = id;
      button.dataset.gaAction = `take:${i}`;
      face(button, tile);
      const vars = { n: i + 1, name: tile.label };
      if (marked) {
        const right = marked.right[i];
        button.classList.add(right ? 'sm-order-right' : 'sm-order-wrong');
        button.append(markIcon(right));
        button.setAttribute('aria-label', text('order.marked', { ...vars, mark: text(right ? 'play.right' : 'play.wrong') }));
      } else button.setAttribute('aria-label', text('order.stop', vars));
      if (i === settle) button.classList.add('sm-order-settle');
      return button;
    });
    if (!locked) {
      const open = make('button', 'sm-order-open');
      open.dataset.gaAction = `place:${items.length}`;
      open.setAttribute('aria-label', text('order.empty', { n: items.length + 1 }));
      items.push(open);
    }
    track.replaceChildren(...items.map((button, i) => {
      if (locked) button.setAttribute('aria-disabled', 'true');
      const li = make('li', 'sm-order-stop');
      const ring = make('span', 'sm-order-ring', String(i + 1));
      ring.setAttribute('aria-hidden', 'true');
      li.append(ring, button);
      return li;
    }));
  }

  // after a wrong part, the tray gives way to the answer
  function drawKey() {
    const marked = key?.[part];
    const wrong = Boolean(marked && !marked.ok);
    tray.hidden = wrong;
    keyBox.hidden = !wrong;
    if (!wrong) return keyBox.replaceChildren();
    const list = make(marked.any ? 'ul' : 'ol', 'sm-order-key-list');
    const title = text(marked.any ? 'order.keyAny' : 'order.key');
    list.setAttribute('aria-label', title);
    const missed = [...marked.missed];
    list.append(...marked.want.map((id, i) => {
      const tile = byId(id);
      const item = make('li', 'sm-order-chip');
      if (!marked.any) {
        // ringed like the stops, so a position and a number on a tile never read as one
        const ring = make('b', 'sm-order-ring', String(i + 1));
        ring.setAttribute('aria-hidden', 'true'); // the ordered list already says the place
        item.append(ring);
      }
      face(item, tile);
      const k = missed.indexOf(id);
      if (k >= 0) {
        missed.splice(k, 1);
        item.classList.add('sm-order-missed');
        item.setAttribute('aria-label', text('order.missed', { name: tile.label }));
      }
      return item;
    }));
    keyBox.replaceChildren(make('p', 'sm-order-key-title', title), list);
  }

  function draw(settle) {
    drawTrack(settle);
    syncTray();
    drawKey();
    placed.forEach((p, i) => frame.setPartDone(i, !key && p.length > 0));
    const open = placed.findIndex((p) => !p.length);
    frame.setReady(open < 0 ? { ready: true } : { ready: false, part: open, message: text('order.needOne') });
    frame.setUndo(history.length && !locked ? undo : null);
  }

  function show(i) {
    mover.cancel();
    part = i;
    buildTray();
    draw();
    mover.refresh();
  }

  function commit(next, settle) {
    history.push({ part, list: placed[part] });
    placed[part] = next;
    draw(settle);
    mover.refresh();
  }

  function append(id, button) {
    if (placed[part].length >= MAX) return;
    const had = document.activeElement === button;
    const n = placed[part].length + 1;
    commit([...placed[part], id], n - 1);
    bringIntoView(stopButton(n - 1)); // where it went
    if (had && button.disabled) {
      const at = buttons.findIndex((b) => b.el === button);
      const next = [...buttons.slice(at + 1), ...buttons.slice(0, at)].find((b) => !b.el.disabled);
      (next?.el ?? root.querySelector('.sm-play-run')).focus();
      mover.refresh();
    }
    frame.announce(text('order.placed', { name: byId(id).label, n }));
  }

  function takeOut(i) {
    const id = placed[part][i];
    const had = inside();
    commit(placed[part].filter((_, k) => k !== i));
    return { id, had };
  }

  function undo() {
    mover.cancel();
    const last = history.pop();
    if (!last) return;
    const was = placed[last.part];
    const gone = [...was, ...last.list].find((id) => id && was.includes(id) !== last.list.includes(id));
    placed[last.part] = last.list;
    if (last.part !== part) {
      part = last.part;
      frame.setPart(part);
      buildTray();
    }
    draw();
    mover.refresh();
    frame.announce(gone ? text('play.undoneName', { name: byId(gone).label }) : text('order.undone'));
  }

  function onDrop(source, target) {
    if (target === null) return;
    const fromTrack = source.startsWith('seq:');
    const putBack = (id) => { said = text('play.putBack', { name: byId(id).label }); };
    if (target === 'tray') {
      if (!fromTrack) return putBack(source.slice('tray:'.length));
      const { id, had } = takeOut(Number(source.slice(4)));
      said = text('play.removed', { name: byId(id).label });
      if (had) buttons.find((b) => b.tile.id === id)?.el.focus();
      return;
    }
    const next = [...placed[part]];
    const from = fromTrack ? Number(source.slice(4)) : -1;
    const id = fromTrack ? next.splice(from, 1)[0] : source.slice('tray:'.length);
    const at = Math.min(Number(target.slice('stop:'.length)), next.length);
    if (at === from || next.length >= MAX) return putBack(id);
    next.splice(at, 0, id);
    const had = inside();
    commit(next, at);
    said = text('order.placed', { name: byId(id).label, n: at + 1 });
    if (had) stopButton(at).focus();
  }

  buildTray();
  draw();
  mover = makeMover({
    root,
    sources: () => (locked ? [] : [
      ...buttons.filter((b) => bound.repeat || !placed[part].includes(b.tile.id)).map((b) => ({ id: `tray:${b.tile.id}`, el: b.el })),
      ...placed[part].map((_, i) => ({ id: `seq:${i}`, el: stopButton(i) })),
    ]),
    targets: () => (locked ? [] : [
      ...[...track.children].flatMap((li, i) => [
        { id: `stop:${i}`, el: li.lastChild },
        { id: `stop:${i}`, el: li, external: true },
      ]),
      ...buttons.filter((b) => b.el.classList.contains('sm-order-home')).map((b) => ({ id: 'tray', el: b.el })),
      { id: 'tray', el: frame.trayEl, external: true },
    ]),
    onDrop,
    scrolls: [frame.trayEl],
    onPick: (id) => {
      if (id === null) for (const li of track.children) li.classList.remove('sm-order-over');
      syncTray();
      mover.refresh();
    },
    onBack: () => {
      if (locked) return;
      const held = mover.picked();
      const i = held?.startsWith('seq:') ? Number(held.slice(4)) : placed[part].length - 1;
      if (i < 0) return;
      mover.cancel();
      const { id, had } = takeOut(i);
      if (had && !inside()) stopButton(i).focus();
      frame.announce(text('play.removed', { name: byId(id).label }));
    },
    announce: (message) => { frame.announce(said ?? message); said = null; },
  });

  // the empty part of the tray takes a held tile back too
  frame.trayEl.addEventListener('click', (e) => {
    if (mover.picked()?.startsWith('seq:') && (e.target === tray || e.target === frame.trayEl)) mover.press('tray');
  });
  // the stop under a dragged tile opens
  root.addEventListener('pointermove', (e) => {
    if (mover.picked() === null || !e.buttons) return;
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('.sm-order-stop');
    for (const li of track.children) li.classList.toggle('sm-order-over', li === under);
  });

  function getAnswer() {
    const core = placed.map((p) => [...p]);
    if (!wrapped) return core[0];
    return { parts: core, ...(bound.flags.length ? { flags: frame.getFlags() } : {}) };
  }

  function lock() {
    if (locked) return;
    mover.cancel();
    locked = true;
    frame.lock();
    draw();
    mover.refresh();
  }

  function submit() {
    if (locked || !placed.every((p) => p.length)) return;
    const answer = getAnswer();
    lock();
    onSubmit(answer);
  }

  return {
    destroy() { mover.destroy(); frame.destroy(); },
    getAnswer,
    setAnswer(answer) {
      mover.cancel();
      placed = (wrapped ? answer.parts : [answer]).map((p) => [...p]);
      history = [];
      frame.setFlags(answer.flags);
      draw();
      mover.refresh();
    },
    submit,
    lock,
    replay: (frames) => frame.replay(frames, { name: `${family.family}, case ${c.id}` }),
    reveal(expected, result) {
      if (expected === undefined) {
        lock();
        return frame.judged(result);
      }
      key = (wrapped ? expected.parts : [expected]).map((e, i) => markPart(placed[i], e));
      lock();
      const wrong = key.findIndex((k) => !k.ok);
      if (wrong >= 0) part = wrong;
      frame.setPart(part);
      buildTray();
      draw();
      if (expected.flags) frame.markFlags(plain(expected.flags));
      frame.markParts(key.map((k) => k.ok));
      return undefined;
    },
  };
}
