// `trace`: the request is a token the player moves along the links, one node at a time.
import { bindView, plain } from '../answer.js';
import { mountFrame, markIcon } from '../frame.js';
import { makeMover } from '../drag.js';
import { addStrings, text } from '../strings.js';
import { mountBoard } from '../../board/board.js';
import { normalise } from '../../board/layout.js';

addStrings({
  'trace.board': 'Diagram. Move the request along the links.',
  'trace.walk': 'Your walk',
  'trace.rightWalk': 'Right walk',
  'trace.start': 'Start',
  'trace.here': 'The request is at {name}. Choose a linked node.',
  'trace.cannot': "The request can't go from {from} to {to}.",
  'trace.step': 'Step {n}: {name}.',
  'trace.back': 'Took back the step to {gone}. The request is at {name}.',
  'trace.needMove': 'Move the request at least one node first.',
});

const make = (tag, className, content = '') => Object.assign(document.createElement(tag), { className, textContent: content });
// length of the shared beginning of two walks
const shared = (a, b) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
};

export function mount(el, { family, view, case: c, onSubmit }) {
  const bound = bindView({ ...family, view }, c);
  const data = normalise(bound.diagram);
  const ids = data.nodes.map((n) => n.id);
  const starts = bound.parts ? bound.parts.map((p) => p.start ?? bound.start) : [bound.start];
  starts.forEach((start, i) => {
    if (ids.includes(start)) return;
    const path = bound.parts ? `view.parts[${i}].start` : 'view.start';
    throw new Error(`family ${family.family}, case ${c.id}: ${path}: no node "${start}"`);
  });
  const wrapped = bound.parts !== undefined || bound.flags.length > 0;
  const name = (id) => data.nodes.find((n) => n.id === id)?.label ?? id;
  const linked = (a, b) => data.links.some((l) => (l.from === a && l.to === b) || (!l.oneWay && l.from === b && l.to === a));

  let walks = starts.map((start) => [start]);
  let part = 0;
  let keys = null; // the right walks, once revealed
  let locked = false;

  const frame = mountFrame(el, { bound, onRun: () => submit(), onPart: (i) => { part = i; draw(); } });
  const root = frame.work.parentElement;
  root.classList.add('sm-trace');
  const list = make('div', 'sm-trace-walks');
  frame.trayEl.append(list);
  // why a tap did nothing, for a player who sees; the live region says it, so this stays out of the reading order
  const why = make('p', 'sm-trace-why');
  why.setAttribute('aria-hidden', 'true');
  const board = mountBoard(frame.work, { diagram: bound.diagram, interactive: true, keepOrientation: true, label: text('trace.board'), onNode: (id) => step(id) });

  const spot = (id, node) => ({ id, el: board.nodeEl(node), external: true });
  // no `announce`: the mover's "Moved x to y" would talk over what step() says
  const mover = makeMover({
    root,
    sources: () => (locked ? [] : [spot('token', walks[part].at(-1))]),
    targets: () => (locked ? [] : ids.filter((id) => id !== walks[part].at(-1)).map((id) => spot(`node:${id}`, id))),
    onDrop: (source, target) => step(target === null ? walks[part].at(-1) : target.slice('node:'.length)),
    onBack: () => undo(),
  });

  function step(id) {
    if (locked) return;
    const here = walks[part].at(-1);
    if (id === here) return frame.announce(text('trace.here', { name: name(here) }));
    if (!linked(here, id)) {
      why.textContent = text('trace.cannot', { from: name(here), to: name(id) });
      list.scrollTop = list.scrollHeight;
      const node = board.nodeEl(id);
      node.classList.remove('is-refused');
      void node.offsetWidth; // restarts the nudge
      node.classList.add('is-refused');
      return frame.announce(why.textContent);
    }
    walks[part].push(id);
    draw();
    frame.announce(text('trace.step', { n: walks[part].length - 1, name: name(id) }));
  }

  function undo() {
    if (locked || walks[part].length < 2) return;
    const gone = walks[part].pop();
    draw();
    frame.announce(text('trace.back', { gone: name(gone), name: name(walks[part].at(-1)) }));
  }

  // One row of stops. `mark(i)` adds the tick, cross or dashed ring after a reveal.
  function row(title, walk, mark) {
    const box = make('div', 'sm-trace-walk');
    const stops = make('ol', 'sm-trace-stops');
    stops.setAttribute('aria-label', title);
    walk.forEach((id, i) => {
      const stop = make('li', 'sm-trace-stop');
      stop.append(make('span', 'sm-trace-num', i ? String(i) : text('trace.start')), make('span', '', name(id)));
      mark?.(stop, i);
      stops.append(stop);
    });
    box.append(make('span', 'sm-trace-walk-name', title), stops);
    return box;
  }

  function draw() {
    const walk = walks[part];
    const want = keys?.[part];
    const same = want ? shared(walk, want) : 0;
    const right = want && same === want.length && same === walk.length;
    list.replaceChildren(row(text('trace.walk'), walk, want && ((stop, i) => {
      if (i === 0 || i > same) return; // past the first wrong step nothing is judged
      stop.append(markIcon(i < same));
    })));
    if (want && !right) {
      list.append(row(text('trace.rightWalk'), want, (stop, i) => stop.classList.toggle('is-missed', i >= same)));
    }
    why.textContent = '';
    if (!want) list.append(why);
    let marks = {};
    if (right) marks = { [want.at(-1)]: 'right' };
    else if (want) {
      if (same < want.length) marks[want[same]] = 'missed';
      if (same < walk.length) marks[walk[same]] = 'wrong';
    }
    board.setState({ token: want ? null : walk.at(-1), path: want ?? walk, marks });
    for (const id of ids) board.nodeEl(id).classList.toggle('sm-play-source', !locked && id === walk.at(-1));
    walks.forEach((w, i) => frame.setPartDone(i, w.length > 1));
    const open = walks.findIndex((w) => w.length < 2);
    frame.setReady(open < 0 ? { ready: true } : { ready: false, part: open, message: text('trace.needMove') });
    frame.setUndo(!locked && walk.length > 1 ? undo : null);
    mover.refresh();
    list.scrollTop = list.scrollHeight;
  }

  function getAnswer() {
    const core = walks.map((w) => [...w]);
    if (!wrapped) return core[0];
    return { parts: core, ...(bound.flags.length ? { flags: frame.getFlags() } : {}) };
  }

  function lock() {
    locked = true;
    frame.lock();
    board.setState({ locked: true });
    for (const id of ids) board.nodeEl(id).classList.remove('sm-play-source', 'sm-play-picked', 'sm-play-target');
    mover.refresh();
  }

  function submit() {
    if (locked || walks.some((w) => w.length < 2)) return;
    const answer = getAnswer();
    lock();
    onSubmit(answer);
  }

  draw();

  return {
    destroy() { mover.destroy(); board.destroy(); frame.destroy(); },
    getAnswer,
    setAnswer(answer) {
      walks = (wrapped ? answer.parts : [answer]).map((w) => [...w]);
      frame.setFlags(answer.flags);
      draw();
    },
    submit,
    lock,
    replay: (frames) => frame.replay(frames, { name: `${family.family}, case ${c.id}`, board: { keep: board.arrangement() } }),
    reveal(expected, result) {
      if (expected === undefined) { lock(); frame.judged(result); return; }
      const key = plain(expected);
      keys = wrapped ? key.parts : [key];
      lock();
      root.classList.add('is-revealed');
      const wrong = keys.findIndex((want, i) => shared(walks[i], want) !== Math.max(walks[i].length, want.length));
      if (wrong >= 0) {
        part = wrong;
        frame.setPart(part);
      }
      draw();
      frame.markParts(keys.map((want, i) => shared(walks[i], want) === Math.max(walks[i].length, want.length)));
      // start at the top, so the player reads their own walk first
      list.scrollTop = 0;
      frame.markFlags(key.flags);
    },
  };
}
