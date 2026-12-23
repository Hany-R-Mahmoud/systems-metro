// A 4:3 framed picture: plain grey until art/<name>.webp loads. Only listed pictures are asked for.
import { h } from './dom.js';

const ART = new URL('../../art/', import.meta.url);
let listed;

const present = () => listed ??= fetch(new URL('index.json', ART), { signal: AbortSignal.timeout(15000) })
  .then((res) => (res.ok ? res.json() : []))
  .catch(() => []);

export function frame(name, alt = '') {
  const box = h('div', { class: 'sm-ui-frame' });
  present().then((names) => {
    if (!names.includes(name)) return;
    const img = new Image();
    img.alt = alt;
    img.addEventListener('load', () => box.replaceChildren(img));
    img.src = new URL(`${name}.webp`, ART).href;
  });
  return box;
}
