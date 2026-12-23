// A small stand-in template that proves the frame and the mover: items go into bins, once per part.
// The body of each bin is `external`, like a board node, and passes its taps on with press().
import { bindView, plain } from '../../../systems-metro/game/src/play/answer.js';
import { mountFrame, markIcon } from '../../../systems-metro/game/src/play/frame.js';
import { makeMover } from '../../../systems-metro/game/src/play/drag.js';

export function mount(el, { family, view, case: c, onSubmit }) {
  const bound = bindView({ ...family, view }, c);
  const parts = bound.parts ?? [{}];
  const wrapped = bound.parts !== undefined || bound.flags.length > 0;
  let placed = parts.map(() => ({}));
  let history = [];
  let part = 0;
  let marks = null;
  let locked = false;
  let mover = null;

  const frame = mountFrame(el, { bound, onRun: () => submit(), onPart: (i) => { part = i; draw(); mover.refresh(); } });
  const make = (tag, className, label = '') => {
    const node = Object.assign(document.createElement(tag), { className, textContent: label });
    if (tag === 'button') node.type = 'button';
    return node;
  };
  const bins = make('div', 'sm-play-dummy-bins');
  bins.dataset.group = 'bins';
  const tray = make('div', 'sm-play-dummy-tray');
  tray.dataset.group = 'tray';
  const home = make('button', 'sm-play-dummy-home', 'Tray');
  frame.trayEl.append(tray);
  frame.work.append(bins);

  const boxes = bound.bins.map((bin) => {
    const box = make('div', 'sm-play-dummy-bin');
    const head = make('button', 'sm-play-dummy-drop', bin.label);
    head.dataset.bin = bin.id;
    const inside = make('div', 'sm-play-dummy-inside');
    inside.dataset.group = `in-${bin.id}`;
    box.append(head, inside);
    box.addEventListener('click', (e) => { if (e.target === box || e.target === inside) mover.press(`bin:${bin.id}`); });
    bins.append(box);
    return { id: bin.id, box, head, inside };
  });
  const items = bound.items.map((item) => {
    const node = make('button', 'sm-play-dummy-item', item.label);
    node.dataset.item = item.id;
    return { id: item.id, el: node };
  });

  const full = (p) => Object.keys(p).length === items.length;

  function draw() {
    for (const { id, el: node } of items) {
      const bin = placed[part][id];
      node.querySelector('.sm-play-mark')?.remove();
      (bin ? boxes.find((b) => b.id === bin).inside : tray).append(node);
      if (marks) node.append(markIcon(marks[part][id] === bin));
    }
    tray.append(home);
    home.hidden = !items.some((i) => placed[part][i.id]);
    placed.forEach((p, i) => frame.setPartDone(i, full(p)));
    const open = placed.findIndex((p) => !full(p));
    frame.setReady(open < 0 ? { ready: true } : { ready: false, part: open, message: 'Put every item into a bin first.' });
    frame.setUndo(history.length ? undo : null);
  }

  function undo() {
    const last = history.pop();
    if (!last) return;
    placed = last;
    draw();
    mover.refresh();
  }

  mover = makeMover({
    root: frame.work.parentElement,
    sources: () => (locked ? [] : items.map((i) => ({ id: `item:${i.id}`, el: i.el }))),
    targets: () => (locked ? [] : [
      ...boxes.flatMap((b) => [{ id: `bin:${b.id}`, el: b.head }, { id: `bin:${b.id}`, el: b.box, external: true }]),
      ...(home.hidden ? [] : [{ id: 'tray', el: home }]),
    ]),
    onDrop(source, target) {
      if (target === null) return;
      history.push(placed.map((p) => ({ ...p })));
      const id = source.slice('item:'.length);
      if (target === 'tray') delete placed[part][id];
      else placed[part][id] = target.slice('bin:'.length);
      draw();
    },
    onBack: () => { if (!locked) undo(); },
    announce: frame.announce,
  });

  function getAnswer() {
    const core = placed.map((p) => ({ ...p }));
    if (!wrapped) return core[0];
    return { parts: core, ...(bound.flags.length ? { flags: frame.getFlags() } : {}) };
  }

  function lock() {
    locked = true;
    frame.lock();
    mover.refresh();
  }

  function submit() {
    if (locked || !placed.every(full)) return;
    const answer = getAnswer();
    lock();
    onSubmit(answer);
  }

  draw();
  mover.refresh();

  return {
    destroy() { mover.destroy(); frame.destroy(); },
    getAnswer,
    setAnswer(answer) {
      placed = (wrapped ? answer.parts : [answer]).map((p) => ({ ...p }));
      history = [];
      frame.setFlags(answer.flags);
      draw();
      mover.refresh();
    },
    submit,
    lock,
    reveal(expected) {
      const key = plain(expected);
      marks = wrapped ? key.parts : [key];
      lock();
      draw();
      frame.markFlags(key.flags);
    },
  };
}
