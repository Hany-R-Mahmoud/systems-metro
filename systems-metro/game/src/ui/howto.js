// How to play: three short panels on one screen and one button on.
import { button, h } from './dom.js';
import { picture } from './frame.js';

export function mountHowto(el, { t, fromMenu, onDone }) {
  // The list is already numbered for a screen reader; the ring is the drawn number.
  const panel = (n, title, text) => h('li', { class: 'sm-howto-step' },
    h('span', { class: 'sm-howto-ring', 'aria-hidden': 'true' }, String(n)),
    h('div', { class: 'sm-howto-panel' },
      picture(`howto-${n}`, { width: 1200, height: 900 }) ?? '',
      h('div', {}, h('h2', {}, title), h('p', {}, text))));
  const root = h('section', { class: 'sm-howto' },
    h('header', { class: 'sm-howto-head' },
      picture(fromMenu ? 'conductor-point' : 'conductor-wave', { fallback: 'conductor-wave', width: 768, height: 768 }) ?? '',
      h('h1', { tabindex: '-1' }, t('nav.howto', 'How to play'))),
    h('ol', { class: 'sm-howto-panels' },
      panel(1, t('howto.read.title', 'Read the sign'),
        t('howto.read.text', 'Each station opens with a short sign that states the rule.')),
      panel(2, t('howto.run.title', 'Make your call, then press Run'),
        t('howto.run.text', 'Set your answer on the board and press Run when you are ready.')),
      panel(3, t('howto.watch.title', 'Watch it play back'),
        t('howto.watch.text', 'The board shows what your call does and whether it holds.'))),
    h('div', { class: 'sm-howto-notes' },
      h('p', {}, t('howto.complete', 'Pass all required steps to complete a station; optional practice is extra. Complete every station on a line to finish it, and every line to finish the network.')),
      h('p', {}, t('howto.save', 'Progress is saved on this browser when storage is available. Open Progress to export a code for a backup or import it on another device. No account or automatic sync.')),
      h('p', { role: 'status', class: 'sm-howto-offline' })),
    button('next', t('howto.go', 'Got it'), onDone, 'sm-ui-btn sm-ui-primary'));
  // Opened by the title's Start (not the menu): the heading answers that press, the button is the next one.
  if (!fromMenu) {
    root.querySelector('h1').dataset.gaConfirmed = 'open:map';
    root.querySelector('[data-ga-action="next"]').dataset.gaPrompt = 'next';
  }
  const offlineStatus = root.querySelector('.sm-howto-offline');
  const sw = globalThis.navigator?.serviceWorker;
  function showOffline() {
    offlineStatus.textContent = sw?.controller
      ? t('howto.offlineReady', 'Game ready offline. Some station pictures and landing previews are saved only when opened online.')
      : sw
        ? t('howto.offlineWaiting', 'Open the game online and wait for the offline download. If it does not finish, reload online to retry.')
        : t('howto.offlineUnsupported', 'Offline download is not available in this browser.');
  }
  showOffline();
  sw?.addEventListener('controllerchange', showOffline);
  el.append(root);
  return { destroy() {
    sw?.removeEventListener('controllerchange', showOffline);
    root.remove();
  } };
}
