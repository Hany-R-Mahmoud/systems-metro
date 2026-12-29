import { make, button, heading, sourceLink } from './card.js';
import { markIcon } from '../play/frame.js';

export function mountRuling(el, { t, outcome, rules = [], sources = [], simplified, last, pose, practice, onRetry, onNext }) {
  const root = make('section', 'sm-ruling');
  const head = make('div', 'sm-ruling-head');
  if (pose) head.append(pose);
  const verdict = heading('h2', 'sm-ruling-verdict', outcome.ok ? t('ruling.ok', 'That holds.') : t('ruling.no', 'Not this time.'));
  const mark = markIcon(Boolean(outcome.ok));
  mark.setAttribute('aria-hidden', 'true'); // the words already say it
  verdict.prepend(mark);
  head.append(verdict);
  root.append(head);

  const scroll = make('div', 'sm-ruling-scroll');
  if (outcome.ok && practice) scroll.append(practice);
  if (simplified) scroll.append(make('p', 'sm-ruling-model', t('model.label', 'Simplified model')));
  if (outcome.notes?.length) {
    const notes = make('ul', 'sm-ruling-notes');
    notes.append(...outcome.notes.map(note => make('li', '', note)));
    scroll.append(notes);
  }
  for (const rule of rules) {
    const item = make('div', 'sm-ruling-rule');
    item.append(make('p', '', rule.statement), sourceLink('sm-ruling-link', sources.find(s => s?.id === rule.sourceId)));
    scroll.append(item);
  }
  if (outcome.ok && last) scroll.append(make('p', '', t('ruling.stationDone', 'This station is done.')));

  const go = outcome.ok
    ? button('sm-ruling-btn', 'next', t('play.next', 'Next'), onNext)
    : button('sm-ruling-btn', 'retry', t('play.retry', 'Retry'), onRetry);
  root.append(scroll, go);
  // card.css draws the button above the text on phones (same query): Tab follows what is drawn.
  // Only the button moves: moving the text would drop its scroll position and any focus inside it.
  const short = globalThis.matchMedia?.('(max-width: 799px), (max-height: 500px)');
  const arrange = () => {
    const held = document.activeElement === go;
    if (short?.matches) scroll.before(go);
    else scroll.after(go);
    if (held) go.focus({ preventScroll: true });
  };
  arrange();
  short?.addEventListener('change', arrange);
  el.append(root);

  // A list that scrolls must be reachable by keyboard, and fades at the bottom edge while there is more.
  const reach = () => {
    if (scroll.scrollHeight > scroll.clientHeight + 1) scroll.tabIndex = 0;
    else scroll.removeAttribute('tabindex');
    scroll.classList.toggle('has-more', scroll.scrollTop + scroll.clientHeight < scroll.scrollHeight - 1);
  };
  scroll.addEventListener('scroll', reach, { passive: true });
  const observer = new ResizeObserver(reach);
  observer.observe(scroll);

  return {
    destroy() {
      observer.disconnect();
      short?.removeEventListener('change', arrange);
      root.remove();
    },
  };
}
