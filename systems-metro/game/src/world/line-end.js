import { make, button, heading, lineBand, lineColours } from '../card/card.js';
import { stationMark, svg } from './map.js';

// Shown once, after the line-complete card of the last line.
export function mountNetwork(el, { t, total, frame, onMap }) {
  const root = make('section', 'sm-lineend');
  if (frame) {
    const picture = make('div', 'sm-lineend-frame');
    picture.append(frame);
    root.append(picture);
  }
  root.append(
    heading('h1', 'sm-lineend-title', t('network.title', 'Network complete')),
    make('p', 'sm-lineend-words', t('network.words', 'All {total} lines are done.').replace('{total}', total)),
    button('sm-lineend-btn', 'next', t('nav.map', 'Map'), onMap),
  );
  el.append(root);
  return { destroy: () => root.remove() };
}

// line: a curriculum line. total: lines on the map. doneLines: lines finished (a count or their ids).
export function mountLineEnd(el, { t, line, frame, total, doneLines, onMap }) {
  const root = make('section', 'sm-lineend');
  lineColours(root, line);
  const picture = make('div', 'sm-lineend-frame');
  if (frame) picture.append(frame);

  const rings = make('div', 'sm-lineend-rings');
  rings.setAttribute('aria-hidden', 'true');
  rings.append(...line.stations.map(() => svg('svg', { class: 'sm-lineend-ring', viewBox: '-15 -15 30 30' },
    stationMark([0, 0], 14, 'done'))));

  const stations = t('lineend.stations', 'All {count} stations are done.').replace('{count}', line.stations.length);
  const lines = t('lineend.lines', '{done} of {total} lines complete.')
    .replace('{done}', Array.isArray(doneLines) ? doneLines.length : doneLines)
    .replace('{total}', total);

  root.append(
    picture,
    lineBand('sm-lineend-band', line),
    rings,
    heading('h1', 'sm-lineend-title', t('lineend.title', 'Line complete')),
    make('p', 'sm-lineend-words', `${stations} ${lines}`),
    button('sm-lineend-btn', 'open:map', t('nav.map', 'Map'), onMap),
  );
  el.append(root);
  return { destroy: () => root.remove() };
}
