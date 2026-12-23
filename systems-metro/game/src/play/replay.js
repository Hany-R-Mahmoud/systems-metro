// The replay after Run (docs/template-views.md section 8): a shelf, a board or, with reduced motion, a still table.
import { mountBoard } from '../board/board.js';
import { normalise } from '../board/layout.js';
import { pieceSvg } from '../icons/pieces.js';
import { addStrings, text } from './strings.js';

addStrings({
  'replay.step': 'Step',
  'replay.skip': 'Skip',
  'replay.next': 'Next',
  'replay.shelf': 'Held',
  'replay.left': 'Taken out',
  'replay.end': '{label} at the end: {items}. {note}',
  'replay.called': 'Your call',
  'replay.named': 'To leave',
  'replay.none': 'none',
  'replay.place': 'At',
  'replay.what': 'What happened',
  'replay.held': '{label}: {items}',
});

const FIELDS = ['at', 'holds', 'leaves', 'board', 'note', 'room'];
const BOARD = ['token', 'path', 'badges', 'load', 'off', 'lost', 'counts', 'marks', 'links'];
const isMap = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isIds = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string' && x !== '');

const namer = (bound) => {
  const items = new Map((bound.items ?? []).map((item) => [item.id, item]));
  return (id) => String(items.get(id)?.label ?? id);
};

/** The line that stays once the drawing has gone: what the shelf held at the end, then the last note. */
export function endLine(frames, bound) {
  const { note } = frames.at(-1);
  const held = frames.findLast((f) => f.holds)?.holds;
  if (!held) return note;
  return text('replay.end', { label: bound.replay?.label ?? text('replay.shelf'), items: held.map(namer(bound)).join(', ') || text('replay.none'), note });
}

/**
 * Throws on a bad frame, naming `name` (family and case) and the frame.
 * @returns {object[]} the frames, each with `leaves` worked out
 */
export function checkFrames(frames, { bound, name = 'replay' }) {
  const fail = (i, message) => { throw new Error(`${name}, frame ${i + 1}: ${message}`); };
  if (!Array.isArray(frames)) throw new Error(`${name}: replay must return a list of frames`);
  if (frames.length > 14) throw new Error(`${name}: ${frames.length} frames, at most 14`);
  const view = bound.replay ?? {};
  const places = bound.strips?.[view.strip ?? 0]?.items.length ?? 0;
  let nodes = null;
  if (bound.diagram) {
    const d = normalise(bound.diagram);
    nodes = new Set([...d.nodes, ...d.zones].map((n) => n.id));
  }
  let held = [];
  let room = view.room;
  return frames.map((f, i) => {
    if (!isMap(f)) fail(i, 'is not an object');
    for (const key of Object.keys(f)) if (!FIELDS.includes(key)) fail(i, `unknown field "${key}"`);
    if (typeof f.note !== 'string' || !f.note) fail(i, 'needs a note');
    if (f.note.length > 60) fail(i, `note is ${f.note.length} characters, over 60`);
    if (f.holds === undefined && f.board === undefined) fail(i, 'needs holds or board');
    if (f.at !== undefined && !(Number.isInteger(f.at) && f.at >= 0 && f.at < places)) fail(i, `at ${f.at} is not a place in the strip (0 to ${places - 1})`);
    for (const key of ['holds', 'leaves']) {
      if (f[key] !== undefined && !isIds(f[key])) fail(i, `${key} must be a list of ids`);
    }
    if (f.room !== undefined) {
      if (i) fail(i, 'room goes on the first frame only');
      if (!(Number.isInteger(f.room) && f.room >= 1 && f.room <= view.room)) fail(i, `room ${f.room} is not a whole number from 1 to view.replay.room (${view.room})`);
      room = f.room;
    }
    if (f.holds) {
      if (!Number.isInteger(view.room) || view.room < 1) fail(i, 'holds needs view.replay.room');
      if (f.holds.length > room) fail(i, `holds ${f.holds.length}, room is ${room}`);
      if (new Set(f.holds).size !== f.holds.length) fail(i, 'holds the same id twice');
    }
    if (f.board !== undefined) {
      if (!isMap(f.board)) fail(i, 'board must be an object');
      if (!nodes) fail(i, 'board needs a view with a diagram');
      for (const key of Object.keys(f.board)) if (!BOARD.includes(key)) fail(i, `unknown board key "${key}"`);
      const b = f.board;
      if (b.links !== undefined && !(Array.isArray(b.links) && b.links.every((l) => isIds(l) && l.length === 2))) fail(i, 'board.links must be a list of pairs of node ids');
      const ids = [b.token, ...(b.path ?? []), ...(b.off ?? []), ...(b.links ?? []).flat(), ...['badges', 'load', 'lost', 'counts', 'marks'].flatMap((k) => Object.keys(b[k] ?? {}))];
      for (const id of ids) if (id !== undefined && id !== null && !nodes.has(id)) fail(i, `board names unknown node "${id}"`);
    }
    const leaves = f.leaves ?? (f.holds ? held.filter((id) => !f.holds.includes(id)) : []);
    held = f.holds ?? held;
    return { ...f, leaves };
  });
}

const make = (tag, className, content) => {
  const node = document.createElement(tag);
  node.className = className;
  if (content !== undefined) node.textContent = String(content);
  if (tag === 'button') node.type = 'button';
  return node;
};

/**
 * @param {{ root: HTMLElement, bound: object, frames: object[], called?: string[], chosen?: string, board?: { links?: string[][], slots?: object },
 *   light: (at: number | null) => void, placeName: (at: number) => string, announce: (message: string) => void, after: HTMLElement }} options
 *   `frames` already checked; `after` takes the focus when the replay held it.
 * @returns {{ done: Promise<{ ended: boolean, skipped: boolean }>, stop: () => void }}
 */
export function playReplay({ root, bound, frames, called, chosen, board, light, placeName, announce, after }) {
  const view = bound.replay ?? {};
  const label = view.label ?? text('replay.shelf');
  const out = view.out ?? text('replay.left');
  const room = frames[0]?.room ?? view.room; // the player's own limit, when the first frame says it
  const items = new Map((bound.items ?? []).map((item) => [item.id, item]));
  const nameOf = namer(bound);
  const hadFocus = root.contains(document.activeElement);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shelfUsed = frames.some((f) => f.holds);
  const asked = view.named !== undefined ? [view.named] : called;

  function tile(id) {
    const node = make('span', `sm-replay-tile${nameOf(id).length <= 3 ? ' is-short' : ''}`);
    const piece = items.get(id)?.piece;
    if (piece) node.append(pieceSvg(piece));
    node.append(make('span', '', nameOf(id)));
    return node;
  }

  const box = make('div', 'sm-replay');
  const stage = make('div', 'sm-replay-stage');
  const note = make('p', 'sm-replay-note');
  const controls = make('div', 'sm-replay-controls');
  box.append(stage, note, controls);
  // the player's own values, where the template's controls are hidden
  if (chosen) box.prepend(make('p', 'sm-replay-asked', chosen));
  root.append(box);
  root.classList.add('is-replay');
  box.classList.toggle('is-still', still);
  // on a short phone the screen scrolls: bring the stage, the note and the controls into sight
  const show = () => box.scrollIntoView({ block: 'end' });

  let timer = 0;
  let mine = null; // the replay's own board
  let finish;
  const done = new Promise((resolve) => {
    let settled = false;
    finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const focused = box.contains(document.activeElement) || (hadFocus && document.activeElement === document.body);
      mine?.destroy();
      box.remove();
      root.classList.remove('is-replay');
      light(null);
      if (focused && result.ended) after.focus();
      resolve(result);
    };
  });
  const end = (skipped) => finish({ ended: true, skipped });
  const control = (name, className, onClick) => {
    const button = make('button', `sm-replay-button ${className}`, text(name));
    button.dataset.gaAction = name.slice('replay.'.length);
    button.addEventListener('click', onClick);
    controls.append(button);
    return button;
  };
  const handle = { done, stop: () => finish({ ended: false, skipped: false }) };

  if (still) {
    if (asked) {
      stage.append(make('p', 'sm-replay-asked', `${text(view.named !== undefined ? 'replay.named' : 'replay.called')}: ${asked.map(nameOf).join(', ') || text('replay.none')}`));
    }
    const table = make('table', 'sm-replay-table');
    const head = table.createTHead().insertRow();
    // checkFrames refuses `at` without a strip, so this also covers a view that has none
    const placed = frames.some((f) => f.at !== undefined);
    table.classList.toggle('has-place', placed);
    for (const name of [...(placed ? [text('replay.place')] : []), ...(shelfUsed ? [label] : []), text('replay.what')]) head.append(make('th', '', name));
    const body = table.createTBody();
    for (const f of frames) {
      const row = body.insertRow();
      if (placed) row.insertCell().textContent = f.at === undefined ? '' : placeName(f.at);
      if (shelfUsed) {
        const cell = row.insertCell();
        cell.className = 'sm-replay-cell';
        cell.append(...(f.holds ?? []).map(tile));
      }
      row.insertCell().textContent = f.note;
    }
    const scroll = make('div', 'sm-replay-scroll');
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'group');
    scroll.setAttribute('aria-label', label);
    scroll.append(table);
    stage.append(scroll);
    note.remove();
    control('replay.next', 'is-main', () => end(false)).focus();
    show();
    return handle;
  }

  // ---- the moving face
  let slots = [];
  let shelf = null;
  let incoming = null;
  const pairs = [];
  let outRow = null;
  const shown = new Map(); // id → its tile on the shelf

  function addPair(id) {
    const pair = make('div', 'sm-replay-pair');
    const spot = make('div', 'sm-replay-spot');
    const left = make('div', 'sm-replay-side');
    left.append(make('span', 'sm-replay-caption', out), spot);
    pair.append(left);
    if (asked && (view.named === undefined || pairs.length === 0)) {
      const call = make('div', 'sm-replay-side is-call');
      call.append(make('span', 'sm-replay-caption', text(view.named !== undefined ? 'replay.named' : 'replay.called')),
        id === undefined ? make('span', 'sm-replay-tile is-none', text('replay.none')) : tile(id));
      pair.append(call);
    }
    outRow.append(pair);
    pairs.push({ pair, spot });
  }

  let full = 0;
  let before = [];
  const pushes = frames.map((f) => {
    const push = f.leaves.length > 0 && before.length === room;
    before = f.holds ?? before;
    if (push) full += 1;
    return push;
  });
  if (shelfUsed) {
    // a big shelf has lower tiles and leavers without frames, so that all of it fits a phone
    const many = room > 5;
    box.classList.toggle('is-many', many);
    const words = frames.flatMap((f) => f.holds ?? []).flatMap((id) => nameOf(id).split(/\s+/));
    const word = Math.max(0, ...words.map((w) => w.length));
    // no slot is narrower than the longest word it has to show; up to three letters are set large
    const slot = Math.max(48, word > 3 ? word * 7 + 14 : word * (many ? 13 : 22) + 12);
    box.style.setProperty('--slot', `${slot}px`);
    const wrap = make('div', 'sm-replay-shelfbox');
    const width = `calc(${room} * ${Math.max(84, slot)}px + ${room - 1} * 6px + 18px)`;
    wrap.style.maxWidth = `calc(${width} + 16px)`;
    incoming = make('div', 'sm-replay-incoming');
    shelf = make('div', 'sm-replay-shelf');
    shelf.setAttribute('role', 'img');
    shelf.setAttribute('aria-label', label);
    slots = Array.from({ length: room }, () => make('span', 'sm-replay-slot'));
    shelf.append(...slots);
    const ends = make('div', 'sm-replay-ends');
    ends.append(...(view.ends ?? []).map((name) => make('span', '', name)));
    for (const node of [incoming, shelf, ends]) node.style.maxWidth = width;
    // the name heads the frame, so it cannot be read as the heading of what left below
    // no row for a newcomer or a leaver when no frame has one: a short phone needs the height
    wrap.append(make('p', 'sm-replay-label', label), ...(full ? [incoming] : []), shelf, ends);
    outRow = make('div', 'sm-replay-out');
    if (many) outRow.append(make('span', 'sm-replay-caption is-all', out));
    for (let i = 0; i < Math.max(1, asked?.length ?? 0); i++) addPair(asked?.[i]);
    stage.append(wrap, ...(asked || frames.some((f) => f.leaves.length) ? [outRow] : []));
  }
  if (frames.some((f) => f.board)) {
    const holder = make('div', 'sm-replay-board');
    stage.append(holder);
    mine = mountBoard(holder, { diagram: bound.diagram, interactive: [], slots: board?.slots, arrows: board?.arrows, keepOrientation: true, label });
    if (board?.links?.length) mine.setState({ links: board.links });
  }

  // moves a tile from where it was (a client rect) to where it now stands
  function fly(node, from, duration, easing) {
    const to = node.getBoundingClientRect();
    node.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }], { duration, easing });
  }

  let index = -1;
  let held = [];
  let left = 0;
  let pending = null; // a push still waiting on the full shelf
  let auto = true;

  const per = Math.min(800, Math.max(280, 4000 / frames.length));
  const hold = Math.min(550, 1000 / (full || 1));
  const wait = (ms, then) => { clearTimeout(timer); timer = setTimeout(then, ms); };

  function commit() {
    const f = frames[index];
    const pushed = pushes[index];
    pending = null;
    shelf?.classList.remove('is-full');
    if (f.board) mine.setState(f.board);
    if (f.holds && shelf) {
      const was = new Map([...shown].map(([id, node]) => [id, node.getBoundingClientRect()]));
      const waiting = incoming.firstElementChild?.getBoundingClientRect();
      incoming.replaceChildren();
      for (const id of f.leaves) {
        if (left >= pairs.length) addPair(undefined);
        const { pair, spot } = pairs[left];
        left += 1;
        const node = tile(id);
        spot.replaceChildren(node);
        pair.classList.add('is-landed');
        // the newest pair is always in sight, even when the pairs don't all fit
        for (const scroller of [outRow, stage]) {
          const under = pair.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom;
          if (under > 0) scroller.scrollTop += under;
        }
        if (was.has(id)) fly(node, was.get(id), 420, 'cubic-bezier(.5, 0, .7, 1.25)');
      }
      shown.clear();
      slots.forEach((slot, i) => {
        const id = f.holds[i];
        if (id === undefined) return slot.replaceChildren();
        const node = tile(id);
        slot.replaceChildren(node);
        shown.set(id, node);
        const from = was.get(id) ?? waiting;
        if (from) fly(node, from, 220, 'ease-out');
        else node.animate([{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
        return undefined;
      });
      held = f.holds;
      shelf.setAttribute('aria-label', text('replay.held', { label, items: held.map(nameOf).join(', ') || text('replay.none') }));
    }
    note.textContent = f.note;
    // after a push the key is seen first and the line read second
    if (pushed) note.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 600 });
    announce(f.note);
    if (index === frames.length - 1) rest();
    else if (auto) wait(per, next);
    show();
  }

  // the last picture stays until the player moves on: Step turns into Next, Skip goes but keeps its room
  function rest() {
    const focused = box.contains(document.activeElement) || (hadFocus && document.activeElement === document.body);
    step.textContent = text('replay.next');
    step.dataset.gaAction = 'next';
    delete skip.dataset.gaAction;
    skip.style.visibility = 'hidden';
    if (focused) step.focus();
  }

  function next() {
    index += 1;
    const f = frames[index];
    light(f.at ?? null);
    if (!pushes[index]) return commit();
    // the hold: the shelf is full and the newcomer waits above the safe end
    const fresh = (f.holds ?? []).filter((id) => !held.includes(id));
    incoming.replaceChildren(...fresh.map(tile));
    shelf.classList.add('is-full');
    note.textContent = '';
    pending = commit;
    wait(hold, commit);
    show();
    return undefined;
  }

  const step = control('replay.step', 'is-main', () => {
    auto = false;
    clearTimeout(timer);
    if (pending) return pending();
    if (index >= frames.length - 1) return end(false);
    return next();
  });
  const skip = control('replay.skip', '', () => end(true));
  step.focus();
  next();
  show();
  return handle;
}
