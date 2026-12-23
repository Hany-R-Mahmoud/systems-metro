import { make, button, heading, sourceLink } from './card.js';
import { markIcon } from '../play/frame.js';

export function mountRuling(el, { t, outcome, rules = [], sources = [], simplified, last, pose, onRetry, onNext }) {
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
  if (simplified) scroll.append(make('p', 'sm-ruling-model', t('model.label', 'Simplified model')));
  for (const rule of rules) {
    const item = make('div', 'sm-ruling-rule');
    item.append(make('p', '', rule.statement), sourceLink('sm-ruling-link', sources.find(s => s?.id === rule.sourceId)));
    scroll.append(item);
  }
  if (outcome.notes?.length) {
    const notes = make('ul', 'sm-ruling-notes');
    notes.append(...outcome.notes.map(note => make('li', '', note)));
    scroll.append(notes);
  }
  if (outcome.ok && last) scroll.append(make('p', '', t('ruling.stationDone', 'This station is done.')));

  root.append(scroll, outcome.ok
    ? button('sm-ruling-btn', 'next', t('play.next', 'Next'), onNext)
    : button('sm-ruling-btn', 'retry', t('play.retry', 'Retry'), onRetry));
  el.append(root);

  // A list that scrolls must be reachable by keyboard.
  const reach = () => {
    if (scroll.scrollHeight > scroll.clientHeight + 1) scroll.tabIndex = 0;
    else scroll.removeAttribute('tabindex');
  };
  const observer = new ResizeObserver(reach);
  observer.observe(scroll);

  return {
    destroy() {
      observer.disconnect();
      root.remove();
    },
  };
}
