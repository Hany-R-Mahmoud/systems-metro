// The 56 px bar on every screen after the title: Back, Map and a small menu.
import { button, h } from './dom.js';

export function mountTopbar(el, { t, onBack, onAction }) {
  const warning = h('p', { class: 'sm-ui-unsaved', role: 'status' });
  const menu = h('div', { class: 'sm-ui-menu', id: 'sm-ui-menu' });
  menu.hidden = true;
  const toggle = button('menu', t('nav.menu', 'Menu'), () => open(menu.hidden));
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', menu.id);

  function open(on) {
    menu.hidden = !on;
    toggle.setAttribute('aria-expanded', String(on));
    if (on) menu.querySelector('button').focus();
  }
  const pick = (action, label) => button(action, label, () => { open(false); onAction(action); });
  menu.append(pick('open:howto', t('nav.howto', 'How to play')), pick('open:progress', t('title.progress', 'Progress')), pick('open:credits', t('credits.title', 'Credits')));

  const nav = h('nav', { class: 'sm-ui-nav' },
    button('back', t('nav.back', 'Back'), onBack),
    h('div', { class: 'sm-ui-nav-middle' }),
    button('open:map', t('nav.map', 'Map'), () => onAction('open:map')),
    toggle, menu);
  const root = h('header', { class: 'sm-ui-bar' }, nav, warning);
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || menu.hidden) return;
    open(false);
    toggle.focus();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) open(false);
  });
  el.append(root);

  return {
    // The title screen has no bar, only the warning line.
    update({ screen, unsaved }) {
      open(false);
      // Taken out of the page, so a hidden Map button never shadows the title's Start.
      if (screen === 'title') nav.remove();
      else if (!nav.isConnected) root.prepend(nav);
      warning.textContent = unsaved ? t('progress.unsaved', "Progress isn't being saved on this device.") : '';
      root.classList.toggle('is-bare', screen === 'title');
    },
  };
}
