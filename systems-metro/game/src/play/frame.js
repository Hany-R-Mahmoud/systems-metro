// The screen around every template: ask, facts, strips, part stops, flags, Undo, Run and the live region.
import { pieceSvg } from '../icons/pieces.js';
import { bringIntoView, scrollerOf } from './drag.js';
import { checkFrames, endLine, playReplay } from './replay.js';
import { addStrings, text } from './strings.js';

addStrings({ 'play.openPlace': 'open place', 'play.ran': 'Running your answer.', 'play.undone': 'Undone.', 'play.undoneName': 'Undone: {name}.' });
// with several parts: these words depend on which parts are unfinished, never on what is in a filled one
addStrings({
  'play.partEmpty': 'Part {n} is still empty.',
  'play.partNotFull': 'Part {n} still has items to place.',
  'play.partBack': 'You can go back to part {m} and change it.',
  'play.partOn': 'You can go to part {m} and change it.',
  'play.partOthers': 'You can still go to the other parts and change them.',
});

const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = String(content);
  return node;
};
const button = (className, content) => Object.assign(el('button', className, content), { type: 'button' });

/** A drawn tick or cross, so right and wrong never rest on colour. */
export function markIcon(right) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('class', 'sm-play-mark');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', text(right ? 'play.right' : 'play.wrong'));
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', right ? 'M3 8.5 6.5 12 13 4.5' : 'M4 4 12 12 M12 4 4 12');
  svg.append(path);
  return svg;
}

/**
 * @param {HTMLElement} host has a set height
 * @param {{ bound: object, onRun?: () => void, onPart?: (i: number) => void }} options `bound` from bindView
 */
export function mountFrame(host, { bound, onRun, onPart }) {
  const root = el('div', 'sm-play');
  const head = el('div', 'sm-play-head');
  const work = el('div', 'sm-play-work');
  const side = el('div', 'sm-play-side');
  const trayEl = el('div', 'sm-play-tray');
  const live = el('div', 'sm-play-live');
  live.setAttribute('aria-live', 'polite');

  head.append(el('p', 'sm-play-ask', bound.ask));

  if (bound.facts?.length) {
    const facts = el('dl', 'sm-play-facts');
    facts.setAttribute('aria-label', text('play.facts'));
    for (const fact of bound.facts) {
      const item = el('div', 'sm-play-fact');
      item.append(el('dt', '', fact.label), el('dd', '', fact.value));
      facts.append(item);
    }
    head.append(facts);
  }

  const stripItems = []; // per strip, its items in order
  const places = []; // open places: they show what stands n-th in a tray
  for (const strip of bound.strips ?? []) {
    const box = el('div', 'sm-play-strip');
    const list = el('ol', 'sm-play-strip-items');
    list.setAttribute('aria-label', strip.label);
    for (const entry of strip.items) {
      const item = el('li', 'sm-play-strip-item', entry.label);
      if (entry.sub !== undefined) item.append(el('small', '', entry.sub));
      if (entry.entry !== undefined) places.push({ item, part: entry.part ?? 0, n: entry.entry, rest: [...item.childNodes].filter((x) => x.nodeName === 'SMALL') });
      list.append(item);
    }
    stripItems.push([...list.children]);
    box.append(el('span', 'sm-play-strip-label', strip.label), list);
    head.append(box);
  }

  /** @param {(part: number, n: number) => string | undefined} nameAt what stands n-th in a tray */
  function fillPlaces(nameAt) {
    for (const { item, part, n, rest } of places) {
      const name = nameAt(part, n);
      item.classList.toggle('is-open', name === undefined);
      item.replaceChildren(name === undefined ? el('span', 'sm-play-sr', text('play.openPlace')) : String(name), ...rest);
    }
  }
  fillPlaces(() => undefined);

  const parts = bound.parts ?? [];
  const stops = [];
  const done = parts.map(() => false);
  let current = 0;
  let judgedParts = [];
  const partName = el('span', 'sm-play-stop-name');

  function drawStops() {
    stops.forEach((stop, i) => {
      const vars = { n: i + 1, total: parts.length, label: parts[i].label ?? '' };
      const verdict = i in judgedParts ? `, ${text(judgedParts[i] ? 'play.right' : 'play.wrong')}` : '';
      stop.setAttribute('aria-label', text(done[i] ? 'play.stopDone' : 'play.stop', vars) + verdict);
      if (i in judgedParts) {
        stop.querySelector('.sm-play-mark')?.remove();
        const icon = markIcon(judgedParts[i]);
        icon.classList.add('sm-play-stop-mark');
        stop.append(icon);
      }
      if (i === current) stop.setAttribute('aria-current', 'step');
      else stop.removeAttribute('aria-current');
      stop.tabIndex = i === current ? 0 : -1;
      stop.firstChild.textContent = done[i] && !(i in judgedParts) ? '✓' : String(i + 1);
    });
    if (stops.length) partName.textContent = parts[current].label ?? '';
  }

  function go(i) {
    current = i;
    drawStops();
    onPart?.(i);
  }

  if (parts.length > 1) {
    const row = el('div', 'sm-play-stops');
    const line = el('div', 'sm-play-line');
    line.setAttribute('role', 'group');
    line.setAttribute('aria-label', text('play.stops'));
    parts.forEach((part, i) => {
      const stop = button('sm-play-stop');
      stop.dataset.gaAction = `part:${i}`;
      stop.append(el('span', 'sm-play-ring'));
      stop.addEventListener('click', () => go(i));
      stops.push(stop);
      line.append(stop);
    });
    line.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = (current + step + parts.length) % parts.length;
      go(next);
      stops[next].focus();
    });
    row.append(line, partName);
    head.append(row);
    drawStops();
  }

  let locked = false;
  const flagButtons = new Map();
  const flagBox = el('div', 'sm-play-flags');
  flagBox.setAttribute('role', 'group');
  flagBox.setAttribute('aria-label', text('play.flags'));
  for (const flag of bound.flags ?? []) {
    const toggle = button('sm-play-flag');
    toggle.dataset.flag = flag.id;
    toggle.dataset.gaAction = `flag:${flag.id}`;
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-checked', String(Boolean(flag.start)));
    const knob = el('span', 'sm-play-switch');
    knob.setAttribute('aria-hidden', 'true');
    toggle.append(knob, ...(flag.piece ? [pieceSvg(flag.piece)] : []), el('span', 'sm-play-flag-label', flag.label));
    toggle.addEventListener('click', () => {
      if (!locked) toggle.setAttribute('aria-checked', String(toggle.getAttribute('aria-checked') !== 'true'));
    });
    flagButtons.set(flag.id, toggle);
    flagBox.append(toggle);
  }

  let timer = 0;
  const announce = (message) => {
    // emptied first, so the same sentence twice is read twice
    clearTimeout(timer);
    live.textContent = '';
    timer = setTimeout(() => { live.textContent = message; }, 30);
  };

  const note = el('p', 'sm-play-note');
  note.hidden = true;
  const undo = button('sm-play-undo', text('play.undo'));
  undo.hidden = true;
  undo.dataset.gaAction = 'undo';
  let onUndo = null;
  undo.addEventListener('click', () => { if (!locked) onUndo?.(); });

  let waiting = { ready: true };
  function noteText() {
    const { part, message, partial } = waiting;
    if (part === undefined || parts.length < 2) return message;
    const first = text(partial ? 'play.partNotFull' : 'play.partEmpty', { n: part + 1 });
    const other = done.findIndex((d, i) => d && i !== part);
    if (other < 0) return first;
    const rest = parts.length > 2 ? 'play.partOthers' : other < part ? 'play.partBack' : 'play.partOn';
    return `${first} ${text(rest, { m: other + 1 })}`;
  }
  const run = button('sm-play-run', text('play.run'));
  run.dataset.gaAction = 'run';
  run.addEventListener('click', () => {
    if (locked) return;
    if (waiting.ready) {
      announce(text('play.ran')); // first, so what the template or the replay says wins
      return onRun?.();
    }
    if (waiting.part !== undefined && parts.length > 1) go(waiting.part);
    const message = noteText();
    if (message) {
      note.textContent = message;
      note.hidden = false;
      note.scrollIntoView({ block: 'nearest' }); // on a short phone it would sit under the sticky Run
      announce(message);
    }
  });

  side.append(trayEl, note);
  if (flagButtons.size) side.append(flagBox);
  side.append(undo, run); // Undo stands beside Run on a phone
  root.append(head, work, side, live);
  host.append(root);

  // What has the focus, or was just changed by a key, is in sight. A finger is on what it touches: nothing moves then.
  let byPointer = false;
  const tabs = new AbortController();
  const follow = (node) => {
    if (!byPointer && node?.isConnected && root.contains(node) && !root.classList.contains('is-replay')) bringIntoView(node);
  };
  root.addEventListener('pointerdown', () => { byPointer = true; }, true);
  root.addEventListener('keydown', () => {
    byPointer = false;
    requestAnimationFrame(() => follow(document.activeElement)); // after the control has done its work
  }, true);
  root.addEventListener('focusin', (e) => follow(e.target));
  // the screen's first focus comes before the styles have loaded: follow it until the player does something
  let used = false;
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) root.addEventListener(type, () => { used = true; }, { capture: true, passive: true });
  const early = new ResizeObserver(() => { if (!used) follow(document.activeElement); });
  for (const node of [root, head, work, trayEl]) early.observe(node);
  // Tab may come in from outside, where no key of ours is heard
  window.addEventListener('keydown', (e) => { if (e.key === 'Tab') byPointer = false; }, { capture: true, signal: tabs.signal });

  // A ruling beside or below takes room from the board. It rests at the question when a mark shows under it,
  // else the work area goes to the top. Once per ruling, and never after the player has scrolled.
  const outer = host.parentElement ?? host;
  const abort = new AbortController();
  let before = null; // the board's size when Run locked the answer
  let settled = false;
  const byPlayer = (e) => {
    if (e.type === 'keydown' && !/^(Arrow|Page|Home$|End$| $)/.test(e.key)) return;
    if (locked && !root.classList.contains('is-replay')) settled = true;
  };
  for (const type of ['wheel', 'touchmove', 'keydown']) outer.addEventListener(type, byPlayer, { passive: true, signal: abort.signal });

  function rest() {
    const box = scrollerOf(root);
    if (!box) return;
    box.scrollTop = 0;
    const edge = box.getBoundingClientRect();
    const stuck = run.getBoundingClientRect(); // no height once the shell hides Run under the ruling
    const foot = stuck.height && getComputedStyle(run).position === 'sticky' ? Math.min(edge.bottom, stuck.top) : edge.bottom;
    const area = work.getBoundingClientRect();
    const marked = [...work.querySelectorAll('.sm-play-mark, .sm-board-mark')].some((mark) => {
      const at = mark.getBoundingClientRect();
      return at.height > 0 && at.bottom <= foot;
    });
    if (marked && Math.min(area.bottom, foot) - area.top >= 120) return;
    const end = head.querySelector('.sm-play-after');
    const by = (end ?? work).getBoundingClientRect().top - edge.top;
    const short = by - (box.scrollHeight - box.clientHeight);
    if (short > 0) {
      // only all the way, so no line is cut in half; the line that stays still has to be whole, so it gets the room
      if (!end || end.getBoundingClientRect().bottom <= foot) return;
      root.style.paddingBottom = `${Math.ceil(short)}px`;
    }
    box.scrollTop = by;
  }

  const sized = new ResizeObserver(() => {
    if (!before || settled || root.classList.contains('is-replay')) return;
    if (outer.clientWidth >= before[0] && outer.clientHeight >= before[1]) return; // no ruling yet
    settled = true;
    rest();
  });
  sized.observe(host);
  sized.observe(outer);

  const setFlags = (values = {}) => {
    for (const [id, toggle] of flagButtons) if (id in values) toggle.setAttribute('aria-checked', String(Boolean(values[id])));
  };
  const getFlags = () => Object.fromEntries([...flagButtons].map(([id, b]) => [id, b.getAttribute('aria-checked') === 'true']));

  // what stays of the replay: its end in one line, and the way to see it again
  function kept(frames, show) {
    const box = el('div', 'sm-play-after');
    const again = button('sm-play-again', text('replay.again'));
    again.dataset.gaAction = 'replay';
    again.addEventListener('click', () => {
      // the replay scrolls the screen: what the player was looking at is put back afterwards
      const at = [];
      for (let n = root; n; n = n.parentElement) at.push([n, n.scrollTop]);
      for (const n of root.querySelectorAll('*')) if (n.scrollTop) at.push([n, n.scrollTop]);
      const room = root.style.paddingBottom;
      root.style.paddingBottom = '';
      show(again, true).done.then(({ ended }) => {
        if (!ended) return;
        root.style.paddingBottom = room;
        for (const [n, top] of at) n.scrollTop = top;
        again.focus({ preventScroll: true });
      });
    });
    box.append(el('p', 'sm-play-end', endLine(frames, bound)), again);
    return box;
  }

  let player = null;
  const light = (at) => (stripItems[bound.replay?.strip ?? 0] ?? []).forEach((item, i) => {
    item.classList.toggle('is-lit', i === at);
    if (i === at) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  });

  function lock() {
    locked = true;
    root.classList.add('is-locked'); // nothing is picked any more: the tray stops sticking
    before ??= [outer.clientWidth, outer.clientHeight];
    note.hidden = true;
    if (document.activeElement === undo) run.focus();
    undo.hidden = true;
    run.setAttribute('aria-disabled', 'true');
    for (const toggle of flagButtons.values()) toggle.setAttribute('aria-disabled', 'true');
  }

  function markParts(list = []) {
    judgedParts = list;
    drawStops();
  }

  return {
    work,
    trayEl,
    announce,
    getFlags,
    setFlags,
    setPart(i) { current = i; drawStops(); },
    setPartDone(i, value) { done[i] = Boolean(value); drawStops(); },
    /**
     * @param {{ ready: boolean, part?: number, message?: string, partial?: boolean }} state what Run does when pressed;
     * `partial` says the unfinished part has something in it
     */
    setReady({ ready, part, message, partial }) {
      if (locked) return;
      waiting = { ready, part, message, partial };
      run.setAttribute('aria-disabled', String(!ready));
      if (ready) note.hidden = true;
      else if (!note.hidden) note.textContent = noteText(); // a note on screen stays true
    },
    /** Shows a 44 px Undo that calls fn; null hides it. */
    setUndo(fn) {
      onUndo = fn;
      if (!fn && document.activeElement === undo) run.focus();
      undo.hidden = !fn || locked;
    },
    lock,
    markParts,
    fillPlaces,
    /** For a result without `expected`: marks `result.parts` and `result.flags`, else one tick or cross on the whole answer. */
    judged(result = {}) {
      lock();
      const onStops = Boolean(result.parts && stops.length);
      const onFlags = Boolean(result.flags && flagButtons.size);
      if (onStops) markParts(result.parts);
      for (const [id, toggle] of flagButtons) {
        toggle.querySelector('.sm-play-mark')?.remove();
        if (result.flags && id in result.flags) toggle.append(markIcon(result.flags[id]));
      }
      if (onStops || (onFlags && !result.parts)) return;
      side.querySelector('.sm-play-verdict')?.remove();
      const verdict = el('p', 'sm-play-verdict');
      verdict.append(markIcon(Boolean(result.correct)), el('span', '', text(result.correct ? 'play.right' : 'play.wrong')));
      run.before(verdict);
    },
    /**
     * Plays `frames` in place of the work area (docs/template-views.md section 8).
     * @param {{ name?: string, called?: string[], chosen?: string, board?: object }} [context]
     * @returns {Promise<{ ended: boolean, skipped: boolean }>}
     */
    replay(frames, { name, called, chosen, board } = {}) {
      lock();
      player?.stop();
      head.querySelector('.sm-play-after')?.remove();
      if (!frames || (Array.isArray(frames) && !frames.length)) return Promise.resolve({ ended: true, skipped: false });
      const checked = checkFrames(frames, { bound, name });
      const show = (after, again) => (player = playReplay({
        root, bound, frames: checked, called, chosen, board, light, announce, after, again,
        placeName: (at) => stripItems[bound.replay?.strip ?? 0]?.[at]?.firstChild?.textContent ?? '',
      }));
      // not said again: the live region already read the last note
      return show(run).done.then((result) => {
        if (result.ended) head.append(kept(checked, show));
        return result;
      });
    },
    markFlags(expected = {}) {
      const now = getFlags();
      for (const [id, toggle] of flagButtons) {
        toggle.querySelector('.sm-play-mark')?.remove();
        if (id in expected) toggle.append(markIcon(now[id] === expected[id]));
      }
    },
    destroy() { player?.stop(); clearTimeout(timer); sized.disconnect(); abort.abort(); tabs.abort(); early.disconnect(); root.remove(); },
  };
}
