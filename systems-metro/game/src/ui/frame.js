// Pictures by file name. Only listed pictures are asked for.
import { h } from './dom.js';

const ART = new URL('../../art/', import.meta.url);
let names = new Set();
let listed;

// Read once, before the first screen draws, so that picture() can answer at once.
export const loadPictures = () => listed ??= fetch(new URL('index.json', ART), { signal: AbortSignal.timeout(5000) })
  .then((res) => (res.ok ? res.json() : []))
  .catch(() => [])
  .then((list) => (names = new Set(list)));

// The first 19: a 4:3 framed picture, plain grey until art/<name>.webp loads.
export function frame(name, alt = '') {
  const box = h('div', { class: 'sm-ui-frame' });
  loadPictures().then((found) => {
    if (!found.has(name)) return;
    const img = new Image();
    img.alt = alt;
    img.addEventListener('load', () => box.replaceChildren(img));
    img.src = new URL(`${name}.webp`, ART).href;
  });
  return box;
}

// Later pictures: an <img> at a fixed size, or null when neither name is in the list. Never a grey slot.
export function picture(name, { fallback, width, height } = {}) {
  const found = [name, fallback].find((each) => names.has(each));
  if (!found) return null;
  const img = new Image(width, height);
  img.alt = '';
  img.className = 'sm-pic';
  // Listed but not loadable (offline, say): the slot closes.
  img.addEventListener('error', () => { img.hidden = true; });
  img.src = new URL(`${found}.webp`, ART).href;
  return img;
}
