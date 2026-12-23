// Small DOM helpers and loading of modules that may not be there yet.
export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

export function button(action, label, onClick, className = 'sm-ui-btn') {
  const node = h('button', { type: 'button', class: className, 'data-ga-action': action }, label);
  node.addEventListener('click', () => onClick?.());
  return node;
}

// The module, or null when the file does not exist. A file that exists and fails still throws.
export async function optional(url) {
  try {
    return await import(url.href);
  } catch (error) {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (res?.status === 404) return null;
    throw error;
  }
}

export function linkStyle(url) {
  if ([...document.styleSheets].some((sheet) => sheet.href === url.href)) return;
  if (document.querySelector(`link[href="${url.href}"]`)) return;
  document.head.append(h('link', { rel: 'stylesheet', href: url.href }));
}
