// A plain message with a few buttons, used when something can't be shown.
import { button, h } from './dom.js';

export function mountNotice(el, { title, text, actions = [] }) {
  const root = h('section', { class: 'sm-ui-notice' });
  if (title) root.append(h('h1', { tabindex: '-1' }, title));
  if (text) root.append(h('p', title ? {} : { tabindex: '-1' }, text));
  root.append(h('div', { class: 'sm-ui-row' }, ...actions.map((a) => button(a.id, a.label, a.onClick))));
  el.append(root);
  return { destroy: () => root.remove() };
}
