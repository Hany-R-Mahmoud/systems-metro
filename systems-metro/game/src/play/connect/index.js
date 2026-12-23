// Lay track between stations: the player draws links on a diagram whose nodes stay still.
// The answer is the list of [from, to] the player drew.
import { along, layout, normalise } from '../../board/layout.js';
import { mountBoard } from '../../board/board.js';
import { bindView, plain } from '../answer.js';
import { makeMover } from '../drag.js';
import { markIcon, mountFrame } from '../frame.js';
import { addStrings, text } from '../strings.js';

addStrings({
  'connect.board': 'Diagram',
  'connect.hint': 'Drag from one part to another, or tap one and then the other.',
  'connect.key': 'Tick: right. Cross: wrong. Dashed line: missed.',
  'connect.from': 'Link starts at {from}. Choose the other end.',
  'connect.cancelled': 'No link drawn.',
  'connect.linked': 'Linked {from} to {to}.',
  'connect.twice': '{from} to {to} is already linked.',
  'connect.full': 'No more links fit. Remove one first.',
  'connect.removed': 'Removed the link from {from} to {to}.',
  'connect.right': 'Right: {from} to {to}.',
  'connect.wrong': 'Wrong: {from} to {to}.',
  'connect.missed': 'Missed: {from} to {to}.',
});

const SVG = 'http://www.w3.org/2000/svg';
function shape(tag, attrs, parent) {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent.append(node);
  return node;
}

const arrow = (points) => {
  const { x, y, dx, dy } = along(points, 1);
  return `M${x - dx * 7 - dy * 5} ${y - dy * 7 + dx * 5}L${x} ${y}L${x - dx * 7 + dy * 5} ${y - dy * 7 - dx * 5}`;
};

export function mount(el, { family, view, case: c, onSubmit }) {
  const bound = bindView({ ...family, view }, c);
  let fixedLinks;
  try {
    fixedLinks = normalise(bound.diagram).links;
  } catch (error) {
    throw new Error(`family ${family.family}, case ${c.id}: view.${error.message}`);
  }
  const { diagram, directed, max = Infinity } = bound;
  const wrapped = bound.flags.length > 0;
  const key = ([from, to]) => JSON.stringify(directed === false ? [from, to].sort() : [from, to]);
  const fixed = new Set(fixedLinks.flatMap((l) => [key([l.from, l.to]), ...(l.both ? [key([l.to, l.from])] : [])]));
  const names = Object.fromEntries(diagram.nodes.map((n) => [n.id, String(n.label ?? n.id)]));
  const ends = ([from, to]) => ({ from: names[from], to: names[to] });

  let links = [];
  let right = null; // after reveal: the keys of the expected links
  let missed = [];
  let locked = false;
  let say = ''; // what the mover's next announcement says
  const abort = new AbortController();

  const frame = mountFrame(el, { bound, onRun: () => submit() });
  const root = frame.work.parentElement;
  root.classList.add('sm-connect');
  // always there, so a message never resizes the diagram and moves the nodes
  const hint = Object.assign(document.createElement('p'), { className: 'sm-connect-hint', textContent: text('connect.hint') });
  frame.trayEl.append(hint);

  const board = mountBoard(frame.work, {
    diagram,
    interactive: true,
    label: text('connect.board'),
    onNode: (id) => { if (!locked) mover.press(`node:${id}`); },
    onLink: ([from, to]) => {
      if (locked) return;
      remove(links.findIndex((l) => l[0] === from && l[1] === to));
      board.nodeEl(from).focus();
    },
  });
  const boardEl = frame.work.querySelector('.sm-board');
  // under the nodes: the line under the finger, and what reveal adds
  const over = shape('svg', { class: 'sm-connect-over', 'aria-hidden': 'true', focusable: 'false' }, boardEl);
  boardEl.insertBefore(over, boardEl.querySelector('.sm-board-nodes'));
  const shown = shape('g', {}, over);
  const finger = ['sm-connect-edge', 'sm-connect-track'].map((name) => shape('path', { class: name }, over));

  function paint() {
    // the board puts an arrowhead on every player link: an undirected one keeps only its line
    if (directed === false) {
      for (const path of boardEl.querySelectorAll('.sm-board-wires :is(.sm-board-edge, .is-drawn)')) {
        path.setAttribute('d', path.getAttribute('d').replace(/(?!^)M.*$/, ''));
      }
    }
    shown.replaceChildren();
    if (!right) return;
    const size = { width: boardEl.clientWidth, height: boardEl.clientHeight };
    const routes = (extra) => layout(diagram, { ...size, extra }).links.filter((l) => l.drawn);

    for (const { from, to, points } of routes([...links, ...missed]).slice(links.length)) {
      const group = shape('g', { class: 'sm-connect-missed' }, shown);
      // drawn the wrong way round: move further off the player's line, so both can be read
      if (links.some(([a, b]) => a === to && b === from)) {
        const { dx, dy } = along(points, 0.5);
        group.setAttribute('transform', `translate(${dy * 9} ${-dx * 9})`);
      }
      for (const name of ['sm-connect-edge', 'sm-connect-track']) {
        const d = points.map((p) => p.join(' ')).join('L');
        shape('path', { class: `${name} is-dashed`, d: `M${d}` }, group);
        if (directed !== false) shape('path', { class: name, d: arrow(points) }, group);
      }
    }
    const spots = [];
    routes(links).forEach(({ points }, i) => {
      const tries = [0.5, 0.3, 0.7].map((t) => along(points, t));
      const spot = tries.find((p) => !spots.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 24)) ?? tries[0];
      spots.push(spot);
      const ok = right.has(key(links[i]));
      const group = shape('g', { class: ok ? 'sm-connect-right' : 'sm-connect-wrong', transform: `translate(${spot.x} ${spot.y})` }, shown);
      shape('circle', { r: 11 }, group);
      const icon = markIcon(ok);
      for (const [k, v] of Object.entries({ x: -8, y: -8, width: 16, height: 16 })) icon.setAttribute(k, v);
      group.append(icon);
    });
  }
  // the board redraws on every change and resize: follow it
  const observer = new MutationObserver(paint);
  observer.observe(boardEl.querySelector('.sm-board-wires'), { childList: true });

  function hover(id) {
    for (const n of diagram.nodes) board.nodeEl(n.id).classList.toggle('sm-connect-target', n.id === id);
  }

  function drawFinger(d) {
    for (const path of finger) path.setAttribute('d', d);
  }

  function tell(message, vars) {
    say = text(message, vars);
    hint.textContent = text('connect.hint');
  }

  function refuse(message, vars) {
    say = text(message, vars);
    hint.textContent = say;
  }

  function link(pair) {
    if (fixed.has(key(pair)) || links.some((l) => key(l) === key(pair))) return refuse('connect.twice', ends(pair));
    if (links.length >= max) return refuse('connect.full');
    links.push(pair);
    tell('connect.linked', ends(pair));
    board.setState({ links });
  }

  function remove(i) {
    if (i < 0) return;
    const [pair] = links.splice(i, 1);
    tell('connect.removed', ends(pair));
    board.setState({ links });
    frame.announce(say);
  }

  const spots = () => (locked ? [] : diagram.nodes.map((n) => ({ id: `node:${n.id}`, el: board.nodeEl(n.id), external: true })));
  const nodeOf = (spot) => spot.slice('node:'.length);
  const mover = makeMover({
    root,
    sources: spots,
    targets: spots,
    onPick(spot) {
      if (spot) return tell('connect.from', { from: names[nodeOf(spot)] });
      tell('connect.cancelled');
      drawFinger('');
      hover(null);
    },
    onDrop(source, target) {
      if (target !== null && target !== source) link([nodeOf(source), nodeOf(target)]);
    },
    onBack: () => { if (!locked) remove(links.length - 1); },
    announce: () => frame.announce(say),
  });

  root.addEventListener('pointermove', (e) => {
    const held = mover.picked();
    if (!held) return;
    const box = boardEl.getBoundingClientRect();
    const from = board.nodeEl(nodeOf(held)).getBoundingClientRect();
    drawFinger(`M${from.x + from.width / 2 - box.x} ${from.y + from.height / 2 - box.y}L${e.clientX - box.x} ${e.clientY - box.y}`);
    const under = board.pointToNode(e.clientX, e.clientY);
    hover(under === nodeOf(held) ? null : under);
  }, { signal: abort.signal });

  function getAnswer() {
    const core = links.map((l) => [...l]);
    return wrapped ? { parts: [core], flags: frame.getFlags() } : core;
  }

  function lock() {
    if (locked) return;
    mover.cancel();
    locked = true;
    root.classList.add('is-locked');
    frame.lock();
    mover.refresh();
    // the board can't drop its Remove buttons by itself; taken out, its arrow keys skip them
    for (const cut of boardEl.querySelectorAll('.sm-board-cut')) cut.remove();
    board.setState({});
  }

  function submit() {
    if (locked) return;
    const answer = getAnswer();
    lock();
    onSubmit(answer);
  }

  return {
    destroy() {
      abort.abort();
      observer.disconnect();
      mover.destroy();
      board.destroy();
      frame.destroy();
    },
    getAnswer,
    setAnswer(answer) {
      links = (wrapped ? answer.parts[0] : answer).map((l) => [...l]);
      frame.setFlags(answer.flags);
      board.setState({ links });
    },
    submit,
    lock,
    replay: (frames) => frame.replay(frames, { name: `${family.family}, case ${c.id}`, board: { links: board.getState().links } }),
    reveal(expected) {
      const answer = plain(expected);
      const want = wrapped ? answer.parts[0] : answer;
      lock();
      right = new Set(want.map(key));
      const drawn = new Set(links.map(key));
      missed = want.filter((l) => !drawn.has(key(l)));
      hint.textContent = text('connect.key');
      paint();
      frame.markFlags(answer.flags);
      frame.announce([
        ...links.map((l) => text(right.has(key(l)) ? 'connect.right' : 'connect.wrong', ends(l))),
        ...missed.map((l) => text('connect.missed', ends(l))),
      ].join(' '));
    },
  };
}
