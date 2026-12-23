// The screen for a first open without a connection, and "Install" in the menu when the browser offers it.
import { button } from './dom.js';
import { picture as named } from './frame.js';
import { mountNotice } from './notice.js';

const ART = new URL('../../art/', import.meta.url);

// The `offline` picture, else the resting conductor, else none: no slot is left for a missing one.
async function picture(root) {
  const listed = await fetch(new URL('index.json', ART), { signal: AbortSignal.timeout(15000) })
    .then((res) => (res.ok ? res.json() : []))
    .catch(() => []);
  for (const name of ['offline', 'conductor-rest'].filter((n) => listed.includes(n))) {
    const img = new Image();
    img.alt = '';
    img.className = 'sm-offline-picture';
    img.src = new URL(`${name}.webp`, ART).href;
    try {
      await img.decode();
    } catch {
      continue;
    }
    root.prepend(img);
    return;
  }
}

export function mountOffline(el, t) {
  const view = mountNotice(el, {
    text: t('app.offline', 'The game needs a connection the first time it opens.'),
    actions: [{ id: 'retry', label: t('play.retry', 'Retry'), onClick: () => location.reload() }],
  });
  picture(el.lastElementChild);
  return view;
}

let offer = null; // the browser's deferred install prompt
let place = null;

function showInstall() {
  if (!place) return;
  const { menu, t } = place;
  menu.querySelector('[data-ga-action="install"]')?.remove();
  if (!offer) return;
  const install = button('install', t('nav.install', 'Install'), () => {
    const now = offer;
    offer = null; // a prompt can be used once
    showInstall();
    const toggle = document.querySelector(`[aria-controls="${menu.id}"]`);
    toggle?.click(); // closes the menu
    toggle?.focus();
    now.prompt();
  });
  install.prepend(named('conductor-rest', { width: 40, height: 40 }) ?? '');
  menu.append(install);
}

// Listens from the first import: the event can come before the menu exists.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); // the menu offers it, nothing pops up
  offer = e;
  showInstall();
});
window.addEventListener('appinstalled', () => {
  offer = null;
  showInstall();
});

export function offerInstall(menu, t) {
  place = { menu, t };
  showInstall();
}
