// mark: tap what satisfies the ask. Two faces: cards sent into trays, or nodes of a diagram.
import { mountBoard } from '../../board/board.js';
import { normalise } from '../../board/layout.js';
import { pieceSvg } from '../../icons/pieces.js';
import { bindView, plain } from '../answer.js';
import { bringIntoView, makeMover, scrollerOf } from '../drag.js';
import { markIcon, mountFrame } from '../frame.js';
import { addStrings, text } from '../strings.js';

addStrings({
  'mark.chosen': 'Your picks',
  'mark.cards': 'Cards',
  'mark.here': 'Tap a card to put it here',
  'mark.empty': 'Nothing here',
  'mark.hint': 'Press to take it out.',
  'mark.hintOrder': 'Press to take it out. Shift with an arrow key moves it.',
  'mark.card': '{name} in {tray}, place {n}',
  'mark.used': '{name}, already in {tray}',
  'mark.added': 'Put {name} in {tray}.',
  'mark.took': 'Took {name} out of {tray}.',
  'mark.full': '{tray} is full.',
  'mark.use': 'Cards now go to {tray}.',
  'mark.room': '{n} of {max}',
  'mark.roomAll': '{n} of {max} in all',
  'mark.marked': 'Marked {name}.',
  'mark.unmarked': 'Removed the mark from {name}.',
  'mark.answer': 'Right answer',
  'mark.missed': 'Missed',
  'mark.nothing': 'nothing',
  'mark.badge': 'answer',
});

let mounts = 0;

const make = (tag, className, content) => {
  const node = document.createElement(tag);
  node.className = className;
  if (content !== undefined) node.textContent = String(content);
  if (tag === 'button') node.type = 'button';
  return node;
};

/**
 * @param {HTMLElement} el has a set height
 * @param {{ family: object, view: object, case: object, onSubmit: (answer: unknown) => void }} options
 */
export function mount(el, { family, view, case: c, onSubmit }) {
  const bound = bindView({ ...family, view }, c);
  if (!bound.items && !bound.diagram) throw new Error(`${family.family} ${c.id}: view needs items or diagram`);
  const tiles = Boolean(bound.items);
  const parts = bound.parts ?? [{ label: text('mark.chosen') }];
  const wrapped = bound.parts !== undefined || bound.flags.length > 0;
  const limit = (p) => parts[p].max ?? bound.max;
  const held = (lists) => lists.reduce((sum, list) => sum + list.length, 0);
  // what `total` lets tray p hold: its own marks and whatever is left in all
  const share = (lists, p) => (bound.total === undefined ? Infinity : lists[p].length + Math.max(0, bound.total - held(lists)));
  /** Places in tray p, the tighter of its own limit and `total`; Infinity: no limit. */
  const room = (lists, p) => Math.min(limit(p) ?? Infinity, share(lists, p));

  let picks = parts.map(() => []);
  let history = [];
  let part = 0;
  let locked = false;
  let key = null; // the revealed answer, per part
  let mover = null;
  let board = null;

  // trays are all on screen and carry their own numbers, so the frame's stops are for diagrams only
  const frame = mountFrame(el, {
    bound: tiles ? { ...bound, parts: undefined } : bound,
    onRun: () => submit(),
    onPart: (i) => { part = i; draw(); },
  });
  const root = frame.work.parentElement;
  root.classList.add('sm-mark-root');
  // entries that are numbers themselves get no second number under them: it reads as an unnamed row
  root.querySelectorAll('.sm-play-strip-items').forEach((list, i) => list.classList.toggle('is-numbers', bound.strips[i].items.every((x) => /^\d+$/.test(x.label))));

  const snapshot = () => picks.map((list) => [...list]);

  /** Adds id to a list of `next`; returns why not, if it can't. */
  function put(next, p, id, at) {
    const list = next[p];
    if (!parts[p].repeat && list.includes(id)) return 'mark.used';
    if (list.length >= room(next, p)) {
      if (!list.length || (limit(p) !== 1 && bound.total !== 1)) return 'mark.full';
      list.length = 0; // one place only: the new one takes it
    }
    list.splice(at ?? list.length, 0, id);
    return null;
  }

  function commit(next, fresh) {
    if (JSON.stringify(next) === JSON.stringify(picks)) return;
    history.push(picks);
    picks = next;
    draw(fresh);
  }

  function undo() {
    if (locked || !history.length) return;
    const was = picks.flat();
    picks = history.pop();
    draw();
    const now = picks.flat();
    const count = (list, id) => list.filter((x) => x === id).length;
    const id = [...was, ...now].find((x) => count(was, x) !== count(now, x));
    frame.announce(id === undefined ? text('play.undone') : text('play.undoneName', { name: tiles ? nameOf(id) : nodeName(id) }));
  }

  function back() {
    if (locked || !picks[part].length) return;
    const next = snapshot();
    const id = next[part].pop();
    commit(next);
    frame.announce(tiles ? text('mark.took', { name: nameOf(id), tray: parts[part].label }) : text('mark.unmarked', { name: nodeName(id) }));
  }

  // ---- diagram face
  const nodes = tiles ? [] : normalise(bound.diagram).nodes;
  const nodeName = (id) => nodes.find((n) => n.id === id)?.label ?? id;

  function onNode(id) {
    if (locked) return;
    const next = snapshot();
    const at = next[part].indexOf(id);
    if (at >= 0) next[part].splice(at, 1);
    else {
      const why = put(next, part, id);
      if (why) return frame.announce(text(why, { tray: parts[part].label }));
    }
    commit(next);
    frame.announce(text(at >= 0 ? 'mark.unmarked' : 'mark.marked', { name: nodeName(id) }));
  }

  function drawBoard() {
    const marks = {};
    const badges = {};
    if (key) {
      const want = key[part].list;
      for (const id of picks[part]) marks[id] = want.includes(id) ? 'right' : 'wrong';
      for (const id of want) if (!marks[id]) { marks[id] = 'missed'; badges[id] = text('mark.badge'); }
    }
    board.setState({ selected: picks[part], marks, badges });
    picks.forEach((list, i) => frame.setPartDone(i, list.length > 0));
  }

  // ---- tile face
  const byId = new Map((bound.items ?? []).map((item) => [item.id, item]));
  const nameOf = (id) => byId.get(id)?.label ?? id;
  const trays = [];
  const sources = new Map();
  let sourceRow = null;
  const hints = `sm-mark-hint-${++mounts}`;
  let trayBox = null;
  // a tray that fills open places of a strip counts as the strip does
  const stripNo = new Map((bound.strips ?? []).flatMap((s) => s.items.flatMap((x, at) => (x.entry === undefined ? [] : [[`${x.part ?? 0}:${x.entry}`, at + 1]]))));
  const placeNo = (p, i) => stripNo.get(`${p}:${i}`) ?? i + 1;
  const numbered = (p) => Boolean(parts[p].ordered) || stripNo.has(`${p}:0`);
  // one size for every card of a board: a bigger "app" beside "logo" would read as a hint
  const big = (bound.items ?? []).every((item) => String(item.label).length <= 3) ? ' is-short' : '';


  function card(tag, id, extra = '') {
    const item = byId.get(id) ?? { label: id };
    const node = make(tag, `sm-mark-card${big}${extra}`);
    if (item.piece) node.append(pieceSvg(item.piece));
    node.append(make('span', 'sm-mark-name', item.label));
    return node;
  }

  function use(p) {
    if (part === p) return;
    part = p;
    draw();
    frame.announce(text('mark.use', { tray: parts[p].label }));
  }

  function refuse(p, why, id) {
    const { box } = trays[p];
    box.classList.remove('is-refused');
    void box.offsetWidth; // restarts the nudge
    box.classList.add('is-refused');
    frame.announce(text(why, { name: nameOf(id), tray: parts[p].label }));
  }

  function tapSource(id) {
    if (locked) return;
    const next = snapshot();
    const why = put(next, part, id);
    if (why) return refuse(part, why, id);
    const top = () => sources.get(id).getBoundingClientRect().top;
    const was = top();
    commit(next, { part, index: next[part].length - 1 });
    // a tray above the cards may have grown: the screen keeps the tapped card under the finger
    const screen = scrollerOf(root);
    if (screen) screen.scrollTop += top() - was;
    // where it went is in sight too; the tapped card stays put at the foot
    bringIntoView(trays[part].row.children[picks[part].length - 1]);
    frame.announce(text('mark.added', { name: nameOf(id), tray: parts[part].label }));
  }

  function takeOut(p, index) {
    if (locked) return;
    const held = document.activeElement === trays[p].row.children[index];
    const id = picks[p][index];
    const next = snapshot();
    next[p].splice(index, 1);
    commit(next);
    frame.announce(text('mark.took', { name: nameOf(id), tray: parts[p].label }));
    // the pressed card is gone: stay in the tray if there is anything left, else go back to the card's source
    if (held) (trays[p].row.querySelectorAll('button')[Math.min(index, next[p].length - 1)] ?? sources.get(id)).focus();
    mover.refresh();
  }

  function shift(event, p, index) {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    if (!step || !event.shiftKey || !parts[p].ordered) return;
    event.preventDefault();
    event.stopPropagation();
    const to = index + step;
    if (locked || to < 0 || to >= picks[p].length) return;
    const next = snapshot();
    next[p].splice(to, 0, ...next[p].splice(index, 1));
    commit(next);
    trays[p].row.children[to].focus();
    mover.refresh();
    frame.announce(text('mark.card', { name: nameOf(picks[p][to]), tray: parts[p].label, n: placeNo(p, to) }));
  }

  function onDrop(source, target) {
    if (target === null) return;
    const [kind, a, b] = source.split(':');
    const from = kind === 'in' ? { p: Number(a), index: Number(b), id: picks[a][b] } : { id: source.slice('src:'.length) };
    const next = snapshot();
    if (target === 'tray') {
      if (from.p !== undefined) next[from.p].splice(from.index, 1);
      return commit(next);
    }
    const [, p, at] = target.split(':').map((x, i) => (i ? Number(x) : x));
    if (from.p === p) {
      if (!parts[p].ordered) return;
      next[p].splice(from.index, 1);
      next[p].splice(at ?? next[p].length, 0, from.id);
    } else {
      // out first: a move between trays adds nothing to `total`
      if (from.p !== undefined) next[from.p].splice(from.index, 1);
      const why = put(next, p, from.id, at);
      // after the mover's own "moved" message, which is not true here
      if (why) return queueMicrotask(() => refuse(p, why, from.id));
    }
    commit(next, { part: p, index: at ?? next[p].length - 1 });
  }

  function buildTrays() {
    const box = make('div', 'sm-mark-trays');
    box.dataset.count = parts.length;
    for (const [p, info] of parts.entries()) {
      const tray = make('div', 'sm-mark-tray');
      tray.setAttribute('role', 'group');
      tray.setAttribute('aria-label', info.label);
      const several = parts.length > 1;
      const head = make(several ? 'button' : 'div', 'sm-mark-head');
      head.dataset.part = p;
      if (several) head.dataset.gaAction = `place:${p}`;
      if (several) head.append(make('span', 'sm-play-ring', p + 1));
      const count = make('span', 'sm-mark-count');
      head.append(make('span', 'sm-mark-title', info.label), count);
      const row = make('div', 'sm-mark-row');
      row.dataset.group = `bin${p}`;
      const answer = make('div', 'sm-mark-answer');
      answer.hidden = true;
      tray.append(head, row, answer);
      // anywhere in the tray that is not a card chooses it
      tray.addEventListener('click', (e) => { if (!locked && !e.target.closest('.sm-mark-card')) use(p); });
      box.append(tray);
      trays.push({ box: tray, head, count, row, answer });
    }
    frame.work.append(box);
    trayBox = box;

    sourceRow = make('div', 'sm-mark-sources');
    sourceRow.dataset.group = 'src';
    sourceRow.setAttribute('role', 'group');
    sourceRow.setAttribute('aria-label', text('mark.cards'));
    for (const item of bound.items) {
      const node = card('button', item.id);
      node.dataset.src = item.id;
      node.dataset.gaAction = `item:${item.id}`;
      // a tap sends the card; the mover keeps drag and arrows
      node.addEventListener('click', (e) => { e.stopPropagation(); tapSource(item.id); });
      sources.set(item.id, node);
      sourceRow.append(node);
    }
    const hint = make('p', 'sm-mark-sr', text('mark.hint'));
    hint.id = hints;
    const hintOrder = make('p', 'sm-mark-sr', text('mark.hintOrder'));
    hintOrder.id = `${hints}-order`;
    frame.trayEl.append(sourceRow, hint, hintOrder);

    // the tray under a carried card opens to receive it
    const over = (tray) => trays.forEach((t) => t.box.classList.toggle('is-over', t.box === tray));
    root.addEventListener('pointermove', (e) => {
      if (mover.picked() !== null) over(document.elementFromPoint(e.clientX, e.clientY)?.closest('.sm-mark-tray'));
    });
    root.addEventListener('pointerup', () => over(null));
    root.addEventListener('pointercancel', () => over(null));
  }

  // ticks and crosses for one tray, and what the right answer holds that the player's doesn't
  function judged(p) {
    const { list: want, ordered } = key[p];
    const left = [...want];
    const right = picks[p].map((id, i) => {
      if (ordered) return want[i] === id;
      const at = left.indexOf(id);
      if (at >= 0) left.splice(at, 1);
      return at >= 0;
    });
    const same = right.every(Boolean) && picks[p].length === want.length;
    // in order: the whole right sequence. Without order: only what is missing.
    const show = same ? null : ordered ? want : left.length || !want.length ? left : null; // extras only: the crosses say it
    return { right, show, title: text(ordered || !want.length ? 'mark.answer' : 'mark.missed') };
  }

  function drawTrays(fresh) {
    trays.forEach(({ box, head, count, row, answer }, p) => {
      const info = parts[p];
      const active = !locked && p === part;
      box.classList.toggle('is-active', active);
      if (head.tagName === 'BUTTON') {
        head.setAttribute('aria-pressed', String(active));
        head.setAttribute('aria-disabled', String(locked));
      }
      const max = room(picks, p);
      // the counter speaks of the limit that bites; a tie is the shared one
      if (max === Infinity) count.textContent = '';
      else if (max === share(picks, p)) count.textContent = text('mark.roomAll', { n: held(picks), max: bound.total });
      else count.textContent = text('mark.room', { n: picks[p].length, max: limit(p) });
      const result = key ? judged(p) : null;

      const cards = picks[p].map((id, i) => {
        const node = card('button', id, fresh?.part === p && fresh.index === i ? ' is-new' : '');
        node.dataset.in = `${p}:${i}`;
        node.dataset.gaAction = `take:${p}:${i}`;
        node.setAttribute('aria-label', text('mark.card', { name: nameOf(id), tray: info.label, n: placeNo(p, i) }));
        if (numbered(p)) node.append(make('span', 'sm-mark-no', placeNo(p, i)));
        if (result) {
          node.setAttribute('aria-disabled', 'true');
          node.setAttribute('aria-label', `${node.getAttribute('aria-label')}, ${text(result.right[i] ? 'play.right' : 'play.wrong')}`);
          node.append(markIcon(result.right[i]));
        } else if (locked) node.setAttribute('aria-disabled', 'true');
        else node.setAttribute('aria-describedby', info.ordered ? `${hints}-order` : hints);
        node.addEventListener('click', (e) => { e.stopPropagation(); takeOut(p, i); });
        node.addEventListener('keydown', (e) => shift(e, p, i));
        return node;
      });
      // a tray with a limit shows its free places; an ordered one without keeps one open, so the count tells nothing
      const free = max !== Infinity ? Math.max(0, max - cards.length) : info.ordered && !locked ? 1 : 0;
      const slots = Array.from({ length: free }, (_, i) => {
        // without a limit the open place carries no number: it must not read as a missing answer
        const slot = make('span', `sm-mark-slot${max === Infinity ? ' is-spare' : ''}`, numbered(p) && max !== Infinity ? placeNo(p, cards.length + i) : undefined);
        slot.setAttribute('aria-hidden', 'true');
        return slot;
      });
      row.classList.toggle('is-ordered', Boolean(info.ordered));
      row.replaceChildren(...cards, ...slots);
      if (!cards.length && (!slots.length || (active && max === Infinity))) {
        row.append(make('p', 'sm-mark-empty', text(active && max ? 'mark.here' : 'mark.empty')));
      }

      answer.hidden = !result?.show;
      answer.replaceChildren();
      if (result?.show) {
        answer.append(make('p', 'sm-mark-answer-title', result.title));
        const list = make('ol', 'sm-mark-answer-row');
        list.setAttribute('aria-label', `${result.title}, ${info.label}`);
        result.show.forEach((id, i) => {
          const item = card('li', id, ' sm-mark-key');
          if (key[p].ordered || stripNo.has(`${p}:0`)) item.append(make('span', 'sm-mark-no', placeNo(p, i)));
          list.append(item);
        });
        if (!result.show.length) list.append(make('li', `sm-mark-card sm-mark-key${big}`, text('mark.nothing')));
        answer.append(list);
      }
    });
    for (const [id, node] of sources) {
      const used = !locked && !parts[part].repeat && picks[part].includes(id);
      node.classList.toggle('is-used', used);
      if (used) node.setAttribute('aria-label', text('mark.used', { name: nameOf(id), tray: parts[part].label }));
      else node.removeAttribute('aria-label');
    }
  }

  /** A tray that scrolls inside itself shows its newest card; the screen is not moved. */
  function show(node) {
    const box = node && scrollerOf(node);
    if (!box || box === root || !root.contains(box)) return;
    const at = node.getBoundingClientRect();
    const view = box.getBoundingClientRect();
    box.scrollTop += Math.max(0, at.bottom - view.bottom) || Math.min(0, at.top - view.top);
  }

  function draw(fresh) {
    if (tiles) drawTrays(fresh);
    else drawBoard();
    frame.fillPlaces((p, n) => {
      const id = picks[p]?.[n];
      return id === undefined ? undefined : (tiles ? nameOf : nodeName)(id);
    });
    frame.setUndo(history.length && parts.some((p) => p.ordered) ? undo : null);
    mover?.refresh();
    if (fresh && tiles) show(trays[fresh.part].row.children[fresh.index]);
  }

  if (tiles) {
    buildTrays();
    mover = makeMover({
      root,
      sources: () => (locked ? [] : [
        ...[...sources].map(([id, node]) => ({ id: `src:${id}`, el: node })),
        ...trays.flatMap((t, p) => [...t.row.querySelectorAll('button')].map((node, i) => ({ id: `in:${p}:${i}`, el: node }))),
      ]),
      targets: () => (locked ? [] : [
        ...trays.map((t, p) => ({ id: `bin:${p}`, el: t.box, external: true })),
        // in an ordered tray a card dropped on another takes its place
        ...trays.flatMap((t, p) => (parts[p].ordered
          ? [...t.row.querySelectorAll('button')].map((node, i) => ({ id: `at:${p}:${i}`, el: node, external: true }))
          : [])),
        { id: 'tray', el: sourceRow, external: true },
      ]),
      onDrop,
      onBack: back,
      announce: frame.announce,
      scrolls: [frame.trayEl, trayBox],
    });
  } else {
    board = mountBoard(frame.work, {
      diagram: bound.diagram,
      interactive: bound.pickable ?? nodes.map((n) => n.id),
      onNode,
      label: bound.ask,
    });
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'Backspace') return;
      e.preventDefault();
      back();
    });
  }

  function getAnswer() {
    if (!wrapped) return [...picks[0]];
    return { parts: snapshot(), ...(bound.flags.length ? { flags: frame.getFlags() } : {}) };
  }

  function lock() {
    if (locked) return;
    locked = true;
    frame.lock();
    // the cards can't be used any more: the trays get their room
    if (tiles) frame.trayEl.hidden = true;
    draw();
  }

  function submit() {
    if (locked) return;
    const answer = getAnswer();
    lock();
    onSubmit(answer);
  }

  draw();

  return {
    getAnswer,
    submit,
    lock,
    setAnswer(answer) {
      picks = (wrapped ? answer.parts : [answer]).map((list) => [...list]);
      history = [];
      frame.setFlags(answer.flags);
      draw();
    },
    replay(frames) {
      lock();
      // entries the player added to a strip are not a call on what leaves
      const added = bound.strips?.some((s) => s.items.some((x) => x.entry !== undefined));
      return frame.replay(frames, { name: `${family.family}, case ${c.id}`, called: added ? undefined : picks[parts.findIndex((p) => p.ordered)], board: { keep: board?.arrangement() } });
    },
    reveal(expected, result) {
      if (expected === undefined) {
        lock();
        frame.judged(result);
        if (tiles && parts.length > 1) result?.parts?.forEach((ok, i) => { trays[i]?.head.querySelector('.sm-play-mark')?.remove(); trays[i]?.head.append(markIcon(ok)); });
        return;
      }
      const lists = wrapped ? expected.parts : [expected];
      key = lists.map((e, i) => ({ list: plain(e), ordered: e?.orderMatters ?? parts[i].ordered === true }));
      locked = true;
      frame.lock();
      if (tiles) frame.trayEl.hidden = true; // their room goes to the right answer
      else {
        const wrong = key.findIndex((k, i) => [...k.list].sort().join() !== [...picks[i]].sort().join());
        if (wrong >= 0) { part = wrong; if (parts.length > 1) frame.setPart(part); }
      }
      draw();
      frame.markFlags(expected.flags);
    },
    destroy() {
      mover?.destroy();
      board?.destroy();
      frame.destroy();
    },
  };
}
