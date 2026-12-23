import { make, button, heading, lineBand, lineColours } from '../card/card.js';

// line: a curriculum line. total: lines on the map. doneLines: lines finished (a count or their ids).
export function mountLineEnd(el, { t, line, frame, total, doneLines, onMap }) {
  const root = make('section', 'sm-lineend');
  lineColours(root, line);
  const picture = make('div', 'sm-lineend-frame');
  if (frame) picture.append(frame);

  const rings = make('div', 'sm-lineend-rings');
  rings.setAttribute('aria-hidden', 'true');
  rings.append(...line.stations.map(() => make('span', 'sm-lineend-ring')));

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
