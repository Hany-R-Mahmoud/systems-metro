// One mover for every template: drag, tap-then-tap and keyboard all end in onDrop(sourceId, targetId | null).
// Sources and targets should be <button>s, so Enter and Space arrive as clicks.
// Ids are per element ('tray:cdn', 'slot:s1', 'seq:2'). An `external` element is a board node: the mover
// only drags from it or drops on it; its taps and keys are the board's, passed on with press(id).
import { addStrings, text } from './strings.js';

addStrings({ 'play.more': 'More below' });

const SLOP = 6; // px a pointer may wander and still be a tap
const EDGE = { top: 48, bottom: 96 }; // how near an edge a carried piece scrolls; the foot also holds the sticky Run
const HOLD = 180; // ms a finger rests on a card to pick it up, where a swipe on the card must scroll

/** The nearest box, from `node` up, that has something to scroll up and down. */
export function scrollerOf(node) {
  for (let el = node; el; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
  }
  return null;
}

const SHADE = 28; // the shell's "more below" shade lies on top of what sticks at the foot

/**
 * Scrolls what it must so that `node` is in sight: below the top of the screen, clear of the shade, and of
 * Run and the tray where they stick at the foot. What is in sight already does not move.
 */
export function bringIntoView(node) {
  const root = node.closest('.sm-play');
  if (!root) return;
  const stuck = [...root.querySelectorAll('.sm-play-run, .sm-play-tray')]
    .filter((el) => el.offsetHeight && getComputedStyle(el).position === 'sticky');
  const holder = stuck.find((el) => el.contains(node));
  // what sticks is in sight where it is: only its own box may need to scroll
  if (holder) {
    const at = node.getBoundingClientRect();
    const box = holder.getBoundingClientRect();
    holder.scrollTop += Math.max(0, at.bottom - box.bottom) || Math.min(0, at.top - box.top);
    return;
  }
  node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const screen = scrollerOf(root);
  if (!screen) return;
  const at = node.getBoundingClientRect();
  const view = screen.getBoundingClientRect();
  const top = Math.max(0, view.top);
  const foot = Math.min(innerHeight, view.bottom, ...stuck.map((el) => el.getBoundingClientRect().top - SHADE));
  if (at.bottom > foot) screen.scrollTop += Math.min(at.bottom - foot, at.top - top);
  else if (at.top < top) screen.scrollTop -= top - at.top + 6;
}

/**
 * @typedef {{ id: string, el: HTMLElement, external?: boolean }} Spot
 * @param {{ root: HTMLElement, sources: () => Spot[], targets: () => Spot[],
 *   onDrop: (sourceId: string, targetId: string | null) => void,
 *   onPick?: (sourceId: string | null) => void,
 *   onBack?: () => void,
 *   announce?: (message: string) => void,
 *   scrolls?: HTMLElement[] }} options `scrolls`: boxes of cards that may hold more than fit
 *   A null target means put back. Arrows move inside a group: the nearest `[data-group]`, else the parent element.
 *   `onBack` answers Backspace (remove the last item).
 */
export function makeMover({ root, sources, targets, onDrop, onPick, onBack, announce, scrolls = [] }) {
  let held = null;
  let drag = null;
  let swallowClick = false;
  const abort = new AbortController();
  const on = (type, fn, capture = false) => root.addEventListener(type, fn, { signal: abort.signal, capture });

  // the innermost entry holding the node
  const hit = (list, node) => list
    .filter((x) => node && x.el.contains(node))
    .reduce((best, x) => (!best || best.el.contains(x.el) ? x : best), null);
  const mine = () => [...new Set([...sources(), ...targets()].filter((x) => !x.external).map((x) => x.el))];
  const nameOf = (node) => node?.getAttribute('aria-label') || node?.textContent.trim() || '';
  const groupOf = (node) => node.closest('[data-group]') ?? node.parentElement;
  const off = (node) => node.getAttribute('aria-disabled') === 'true';

  function roving(keep) {
    const groups = new Map();
    for (const node of mine()) {
      const group = groupOf(node);
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(node);
    }
    for (const nodes of groups.values()) {
      const first = nodes.find((n) => n === keep) ?? nodes.find((n) => n.tabIndex === 0) ?? nodes[0];
      for (const node of nodes) node.tabIndex = node === first ? 0 : -1;
    }
  }

  let painted = []; // every element that may carry a class of ours
  function paint() {
    const from = sources();
    const to = targets();
    // one that left the lists loses its classes
    for (const el of painted) el.classList.remove('sm-play-source', 'sm-play-target', 'sm-play-picked', 'sm-play-holds');
    painted = [...from, ...to].map((x) => x.el);
    for (const { id, el, external } of from) {
      el.classList.add('sm-play-source');
      el.classList.toggle('sm-play-picked', id === held);
      if (external) continue;
      if (id === held) el.setAttribute('aria-pressed', 'true');
      else el.removeAttribute('aria-pressed');
    }
    for (const { el } of to) el.classList.toggle('sm-play-target', held !== null);
    settle();
  }

  // Where its box or the screen can scroll, a card leaves a swipe to the browser (play.css) and is carried after a hold.
  // Set ahead of the touch: the browser reads `touch-action` as the finger lands.
  function holds() {
    for (const { el } of sources()) el.classList.toggle('sm-play-holds', Boolean(scrollerOf(el)));
  }

  function setHeld(id) {
    held = id;
    paint();
    onPick?.(id);
  }

  function cancel() {
    if (held === null) return;
    const node = sources().find((s) => s.id === held)?.el;
    setHeld(null);
    announce?.(text('play.putBack', { name: nameOf(node) }));
  }

  function drop(sourceId, targetId) {
    const name = nameOf(sources().find((s) => s.id === sourceId)?.el);
    const target = nameOf(targets().find((t) => t.id === targetId)?.el);
    const hadFocus = root.contains(document.activeElement);
    setHeld(null);
    onDrop(sourceId, targetId);
    const said = targetId === null ? 'play.putBack' : /^tray(:|$)/.test(targetId) ? 'play.removed' : 'play.moved';
    announce?.(text(said, { name, target }));
    // the template may have redrawn: never leave focus lost
    let next = document.activeElement;
    if (hadFocus && !(next && next !== document.body && root.contains(next))) {
      const at = targets().find((t) => t.id === targetId)?.el;
      const rest = [...sources().filter((s) => s.id === sourceId), ...sources(), ...targets()].map((x) => x.el);
      // a tray often takes no focus itself: then what is in it, then where the piece came from
      for (const el of [at, at?.querySelector('button:not(:disabled)'), ...rest]) {
        el?.focus();
        next = document.activeElement;
        if (next === el) break;
      }
    }
    roving(next);
    paint();
  }

  // what a tap means, from the mover's own click or from press()
  function act(source, target) {
    if (held !== null) {
      if (source?.id === held) return cancel();
      if (target) return drop(held, target.id);
    }
    if (!source || off(source.el)) return;
    setHeld(source.id);
    announce?.(text('play.picked', { name: nameOf(source.el) }));
    // where it can go is in sight too
    const places = targets().filter((t) => !t.el.contains(source.el) && t.el.offsetHeight);
    if (places.length) bringIntoView(places[0].el);
  }

  // Says where cards are cut off: at the foot of their own box, or over Run when the whole screen scrolls.
  function more() {
    const run = root.querySelector('.sm-play-run');
    // a tray that sticks above Run (play.css) covers what scrolls under it, and holds the sign in a row on its upper edge
    const stuck = run && [...root.querySelectorAll('.sm-play-tray')].find((el) => el.offsetHeight && getComputedStyle(el).position === 'sticky');
    const over = stuck ? Math.max(0, Math.round(run.getBoundingClientRect().top - stuck.getBoundingClientRect().top)) : 0;
    let below = false;
    for (const box of scrolls) {
      const own = box.scrollHeight - box.clientHeight > 16; // less than that is padding, not a card
      // a few px over must not catch the swipe that should scroll the screen (play.css)
      box.classList.toggle('is-snug', !own);
      box.dataset.more = text('play.more');
      box.classList.toggle('has-more', own && box.scrollTop + box.clientHeight < box.scrollHeight - 4);
      if (!own && run && scrollerOf(box.parentElement)) {
        const foot = run.getBoundingClientRect().top + 8;
        below ||= [...box.querySelectorAll('button')].some((card) => card.getBoundingClientRect().bottom > foot - (stuck?.contains(card) ? 0 : over));
      }
    }
    const side = run?.closest('.sm-play-side');
    // a turned phone's column (play.css): Run stands beside the page, and the sign goes to the foot of the left part
    const beside = Boolean(side) && getComputedStyle(side).position === 'sticky';
    run?.classList.toggle('is-beside', beside);
    // placed by the layout, never by a measured offset: the row is there as long as the tray sticks, so nothing jumps
    for (const tray of root.querySelectorAll('.sm-play-tray')) tray.classList.toggle('is-signed', tray === stuck);
    for (const el of [root, stuck]) if (el) el.dataset.more = text('play.more');
    if (!run || !(scrolls.length || stuck || beside)) return;
    // the cards in a tray that sticks are always in sight: what may be missed is the page under it
    const page = (stuck || beside) && scrollerOf(root);
    if (beside) below = false;
    if (page) below = page.scrollTop + page.clientHeight < page.scrollHeight - 16;
    run.dataset.more = text('play.more');
    run.classList.toggle('has-below', below);
  }
  // once per frame, and never while a template mounts: both measure the page
  let settling = 0;
  function settle() {
    settling ||= requestAnimationFrame(() => {
      settling = 0;
      holds();
      more();
    });
  }
  const sized = new ResizeObserver(settle);
  for (const el of [root, ...root.children, ...scrolls]) sized.observe(el);
  // any scroller: the box itself, the screen, or the shell's board around it
  window.addEventListener('scroll', settle, { capture: true, passive: true, signal: abort.signal });

  // runs every frame of a drag, so a piece held still at an edge keeps the scroller moving
  function edgeScroll() {
    if (!drag?.ghost) return;
    const box = scrollerOf(root);
    if (box) {
      const { top, bottom } = box.getBoundingClientRect();
      // only toward the edge the piece was carried to: picking one up at the foot must not scroll
      const up = drag.atY <= drag.y ? top + EDGE.top - drag.atY : 0;
      const down = drag.atY >= drag.y ? drag.atY - (bottom - EDGE.bottom) : 0;
      if (up > 0) box.scrollTop -= Math.min(12, up / 4);
      else if (down > 0) box.scrollTop += Math.min(12, down / 4);
    }
    drag.frame = requestAnimationFrame(edgeScroll);
  }

  function endDrag() {
    if (!drag) return;
    clearTimeout(drag.timer);
    cancelAnimationFrame(drag.frame);
    drag.ghost?.remove();
    drag.el.classList.remove('sm-play-dragging');
    drag = null;
  }

  function lift() {
    const box = drag.el.getBoundingClientRect();
    drag.el.setPointerCapture(drag.pointerId);
    drag.was = held;
    setHeld(drag.id);
    const ghost = drag.el.cloneNode(true);
    ghost.classList.add('sm-play-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    for (const name of ['id', 'data-test', 'data-ga-action', 'tabindex']) ghost.removeAttribute(name);
    Object.assign(ghost.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    root.append(ghost);
    drag.el.classList.add('sm-play-dragging');
    drag.ghost = ghost;
  }

  on('pointerdown', (e) => {
    swallowClick = false;
    if (drag || e.button !== 0 || !e.isPrimary) return;
    const source = hit(sources(), e.target);
    if (!source || off(source.el)) return;
    const touch = e.pointerType !== 'mouse';
    drag = { id: source.id, el: source.el, x: e.clientX, y: e.clientY, pointerId: e.pointerId, ghost: null, moved: false, touch };
    if (!touch || !source.el.classList.contains('sm-play-holds')) return;
    drag.waits = true;
    drag.timer = setTimeout(() => {
      if (!drag.el.isConnected) return endDrag();
      lift();
      drag.ghost.style.transform = 'scale(1.08)'; // it has not moved yet: show that it came up
    }, HOLD);
  });

  // a held card: the browser must not take the finger for a scroll
  root.addEventListener('touchmove', (e) => { if (drag?.ghost) e.preventDefault(); }, { passive: false, signal: abort.signal });
  // a long press opens no menu
  on('contextmenu', (e) => { if (drag?.touch) e.preventDefault(); });

  on('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < SLOP) return;
      // moved before the hold was up: a swipe, not a carry
      if (drag.waits && !drag.ghost) return endDrag();
      if (!drag.ghost) lift();
      drag.moved = true;
      drag.frame = requestAnimationFrame(edgeScroll);
    }
    drag.atY = e.clientY;
    drag.ghost.style.transform = `translate(${dx}px, ${dy}px)`;
  });

  on('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { id, ghost, moved, was } = drag;
    endDrag();
    if (!ghost) return; // a tap: the click does it
    if (!moved) return setHeld(was); // held and let go in place: it goes back down, and a click is a tap as always
    swallowClick = true;
    const under = hit(targets(), document.elementFromPoint(e.clientX, e.clientY));
    drop(id, under?.id ?? null);
  });

  // cancelled by the system: the piece goes back
  on('pointercancel', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const moved = drag.ghost;
    endDrag();
    if (moved) cancel();
  });

  // capture: the click that ends a drag must not reach a board node either
  on('click', (e) => {
    if (!swallowClick) return;
    swallowClick = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);

  on('click', (e) => {
    const source = hit(sources(), e.target);
    const target = hit(targets(), e.target);
    // whose tap is it: the innermost one's. A button standing inside a board node stays the mover's.
    const inner = source && target ? (target.el.contains(source.el) ? source : target) : source ?? target;
    if (inner?.external) return;
    act(source, target);
  });

  on('keydown', (e) => {
    swallowClick = false;
    if (e.key === 'Escape') {
      if (held === null) return;
      e.preventDefault();
      e.stopPropagation();
      endDrag();
      cancel();
      return;
    }
    if (e.key === 'Backspace' && onBack) {
      e.preventDefault();
      onBack();
      refresh();
      return;
    }
    const nodes = mine();
    const at = hit(nodes.map((el) => ({ el })), e.target)?.el;
    if (!at) return;
    const group = nodes.filter((n) => groupOf(n) === groupOf(at));
    const i = group.indexOf(at);
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: group.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = group[(to + group.length) % group.length];
    roving(next);
    next.focus();
  });

  function refresh() {
    if (held !== null && !sources().some((s) => s.id === held)) held = null;
    roving(document.activeElement);
    paint();
  }

  refresh();

  return {
    refresh,
    press: (id) => act(sources().find((s) => s.id === id) ?? null, targets().find((t) => t.id === id) ?? null),
    picked: () => held,
    cancel,
    destroy() {
      endDrag();
      abort.abort();
      sized.disconnect();
      held = null;
      paint();
      for (const el of painted) el.classList.remove('sm-play-source', 'sm-play-holds');
      cancelAnimationFrame(settling);
    },
  };
}
