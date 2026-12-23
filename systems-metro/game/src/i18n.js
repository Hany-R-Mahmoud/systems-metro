// Every string of the shell. Placeholders stay as written unless `params` fills them.
let strings = {};

export async function loadStrings(url = new URL('../i18n/en.json', import.meta.url)) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (res.ok) strings = await res.json();
  } catch {
    // the fallbacks in the code are the same words
  }
}

export const allStrings = () => strings;

export function t(key, fallback, params) {
  const text = strings[key] ?? fallback ?? key;
  return params ? text.replace(/\{(\w+)\}/g, (m, k) => params[k] ?? m) : text;
}
