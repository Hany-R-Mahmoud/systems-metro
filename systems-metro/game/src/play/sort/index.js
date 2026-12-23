// `sort`: bins are platforms; items wait in the tray and are put on one (docs/template-views.md section 5).
import { bindView, plain } from '../answer.js';
import { mountFrame, markIcon } from '../frame.js';
import { makeMover } from '../drag.js';
import { addStrings, text } from '../strings.js';
import { pieceSvg } from '../../icons/pieces.js';

addStrings({
  'sort.bins': 'Bins',
  'sort.tray': 'Tray',
  'sort.back': 'Back to tray',
  'sort.missing': 'Put every item into a bin first.',
  'sort.goes': 'Goes to {bin}',
});

const make = (tag, className, label = '') => {
  const node = Object.assign(document.createElement(tag), { className, textContent: label });
  if (tag === 'button') node.type = 'button';
  return node;
};

const icon = (piece) => {
  if (!piece) return [];
  const svg = pieceSvg(piece);
  svg.classList.add('sm-sort-icon');
  return [svg];
};

// only touched when it changes, so focus stays where it is
const fill = (box, nodes) => {
  if (nodes.length !== box.children.length || nodes.some((n, i) => box.children[i] !== n)) box.replaceChildren(...nodes);
};

export function mount(el, { family, view, case: c, onSubmit }) {
  const bound = bindView({ ...family, view }, c);
  const wrapped = bound.parts !== undefined || bound.flags.length > 0;
  const parts = bound.parts ?? [{}];
  const lists = parts.map((p) => p.items ?? bound.items);
  for (const [path, ok] of [['view.bins', bound.bins?.length], ['view.items', lists.every((l) => l?.length)]]) {
    if (!ok) throw new Error(`family ${family.family}, case ${c.id}: ${path} needs a list`);
  }

  let placed = parts.map(() => ({}));
  let trail = parts.map(() => []); // ids in the order they were put away, for Backspace
  let part = 0;
  let keys = null; // the right bins, once revealed
  let verdict = null; // one mark per part, when reveal gets no key
  let locked = false;
  let settling = null;
  let mover = null;
  let lastHeld = null;

  const frame = mountFrame(el, { bound, onRun: () => submit(), onPart: (i) => { mover.cancel(); part = i; draw(); mover.refresh(); } });
  const root = frame.work.parentElement;
  root.classList.add('sm-sort');

  const bins = make('div', `sm-sort-bins${bound.bins.length > 3 ? ' is-many' : ''}`);
  bins.setAttribute('role', 'group');
  bins.setAttribute('aria-label', text('sort.bins'));
  bins.dataset.group = 'bins';
  const boxes = bound.bins.map((bin) => {
    const box = make('div', 'sm-sort-bin');
    box.dataset.bin = bin.id;
    const sign = make('button', 'sm-sort-sign');
    sign.append(...icon(bin.piece), make('span', 'sm-sort-name', bin.label));
    const inside = make('div', 'sm-sort-inside');
    inside.setAttribute('role', 'group');
    inside.setAttribute('aria-label', bin.label);
    inside.dataset.group = `in-${bin.id}`;
    box.append(sign, inside);
    box.addEventListener('click', (e) => { if (e.target === box || e.target === inside) mover.press(`bin:${bin.id}`); });
    bins.append(box);
    return { id: bin.id, label: bin.label, box, sign, inside };
  });
  frame.work.append(bins);

  const tray = make('div', 'sm-sort-tray');
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', text('sort.tray'));
  tray.dataset.group = 'tray';
  tray.addEventListener('click', (e) => { if (e.target === tray) mover.press('tray'); });
  const home = make('button', 'sm-sort-home', text('sort.back'));
  home.dataset.group = 'home';
  frame.trayEl.append(tray);

  const items = lists.map((list) => list.map((item) => {
    const node = make('button', 'sm-sort-item');
    node.dataset.item = item.id;
    const name = make('span', 'sm-sort-name', item.label);
    node.append(...icon(item.piece), name);
    return { id: item.id, label: item.label, el: node, name };
  }));

  const full = (p) => lists[p].every((i) => placed[p][i.id] !== undefined);
  const isPlaced = (sourceId) => Boolean(sourceId) && placed[part][sourceId.slice('item:'.length)] !== undefined;

  function draw() {
    const now = items[part];
    for (const item of now) {
      const bin = placed[part][item.id];
      const want = keys?.[part]?.[item.id];
      item.el.querySelector('.sm-play-mark')?.remove();
      item.name.replaceChildren(item.label);
      item.el.classList.toggle('is-settling', settling === item.id);
      if (want === undefined) continue;
      if (bin !== undefined) item.el.append(markIcon(bin === want));
      if (bin !== want) item.name.append(make('small', '', text('sort.goes', { bin: boxes.find((b) => b.id === want)?.label ?? want })));
    }
    for (const box of boxes) {
      const here = now.filter((i) => placed[part][i.id] === box.id).map((i) => i.el);
      // after Run the bin names make a full bin's items tall, so it gets more room
      box.box.classList.toggle('is-crowded', Boolean(keys) && here.length > 4);
      fill(box.inside, here);
    }
    const waiting = now.filter((i) => placed[part][i.id] === undefined).map((i) => i.el);
    const extra = verdict ? [verdict[part]] : !locked && waiting.length < now.length ? [home] : [];
    fill(tray, [...waiting, ...extra]);
    tray.hidden = !tray.children.length;
    parts.forEach((_, i) => frame.setPartDone(i, full(i)));
    const open = parts.findIndex((_, i) => !full(i));
    frame.setReady(open < 0 ? { ready: true } : { ready: false, part: open, message: text('sort.missing') });
  }

  function put(id, bin) {
    trail[part] = trail[part].filter((x) => x !== id);
    if (bin === undefined) delete placed[part][id];
    else {
      placed[part][id] = bin;
      trail[part].push(id);
    }
    settling = id;
    draw();
  }

  mover = makeMover({
    root,
    sources: () => (locked ? [] : items[part].map((i) => ({ id: `item:${i.id}`, el: i.el }))),
    targets: () => {
      if (locked) return [];
      const held = mover?.picked();
      const from = isPlaced(held) ? placed[part][held.slice('item:'.length)] : undefined;
      return [
        ...boxes.map((b) => ({ id: `bin:${b.id}`, el: b.sign })),
        // the held item's own bin takes no drop, so a tap on a neighbour picks that one instead
        ...boxes.filter((b) => b.id !== from).map((b) => ({ id: `bin:${b.id}`, el: b.box, external: true })),
        // the tray takes back only what left it
        ...(from === undefined ? [] : [{ id: 'tray', el: home }, { id: 'tray', el: tray, external: true }]),
      ];
    },
    onPick(sourceId) {
      const open = isPlaced(sourceId);
      // hiding the button that has focus would drop the focus
      if (!open && document.activeElement === home) items[part].find((i) => `item:${i.id}` === lastHeld)?.el.focus();
      home.classList.toggle('is-open', open);
      tray.classList.toggle('is-open', open);
      lastHeld = sourceId;
    },
    onDrop(source, target) {
      if (target === null) return;
      put(source.slice('item:'.length), target === 'tray' ? undefined : target.slice('bin:'.length));
    },
    onBack() {
      const id = trail[part].at(-1);
      if (locked || id === undefined) return;
      mover.cancel();
      const { label } = items[part].find((i) => i.id === id);
      put(id, undefined);
      frame.announce(text('play.removed', { name: label }));
      if (!root.contains(document.activeElement)) items[part].find((i) => i.id === id).el.focus();
    },
    announce: frame.announce,
  });

  function getAnswer() {
    const core = placed.map((p) => ({ ...p }));
    if (!wrapped) return core[0];
    return { parts: core, ...(bound.flags.length ? { flags: frame.getFlags() } : {}) };
  }

  function lock() {
    if (locked) return;
    mover.cancel();
    locked = true;
    settling = null;
    root.classList.add('is-locked');
    for (const item of items.flat()) item.el.classList.remove('sm-play-source');
    frame.lock();
    draw();
    mover.refresh();
  }

  function submit() {
    if (locked || !parts.every((_, i) => full(i))) return;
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
      placed = parts.map((_, i) => ({ ...(wrapped ? answer.parts?.[i] : answer) }));
      trail = placed.map((p) => Object.keys(p));
      settling = null;
      if (answer.flags) frame.setFlags(answer.flags);
      draw();
      mover.refresh();
    },
    submit,
    lock,
    replay: (frames) => frame.replay(frames, { name: `${family.family}, case ${c.id}` }),
    reveal(expected, result) {
      lock();
      const key = plain(expected);
      if (key === undefined) {
        // a family with its own judge may give no key: one mark for each part and switch
        verdict = parts.map((_, i) => {
          const line = make('p', 'sm-sort-verdict');
          line.append(markIcon(Boolean(result?.parts?.[i] ?? result?.correct)));
          return line;
        });
        const on = frame.getFlags();
        frame.markFlags(Object.fromEntries(Object.entries(result?.flags ?? {}).map(([id, ok]) => [id, ok ? on[id] : !on[id]])));
      } else {
        keys = wrapped ? key.parts : [key];
        // open on a part that has something wrong, so the player sees it
        const wrong = lists.findIndex((list, p) => list.some((i) => placed[p][i.id] !== keys[p]?.[i.id]));
        if (wrong >= 0) {
          part = wrong;
          frame.setPart(wrong);
        }
        frame.markFlags(key.flags);
      }
      draw();
    },
  };
}
