// One line drawn large: every station with number, title, kind of play and state.
import { lineStations, pathD } from './geometry.js';
import { fallbackT, fill, html, lineColour, lineNumber, lineText, stationMark, svg } from './map.js';

const PLAY = {
  journey: { word: 'Journey', d: 'M2 1L11 6L2 11Z' },
  workshop: { word: 'Workshop', d: 'M2 2H10V10H2Z' },
  'rush-hour': { word: 'Under load', d: 'M6 0L12 6L6 12L0 6Z' },
};
const STATE_WORD = { new: 'not started', seen: 'card seen', done: 'done' };
const STEP = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

export function mountLine(el, { line, states = {}, onStation, frame = null, banner = null, thumbs = {}, t = fallbackT }) {
  const root = html('div', { class: 'world-line' });
  root.style.setProperty('--line', lineColour(line));
  root.style.setProperty('--line-text', lineText(line));
  if (['L04', 'L13'].includes(line.id)) root.classList.add('is-cased');

  const list = html('div', { class: 'line-stations' });
  const head = html('h1', { class: 'line-head' },
    html('span', { class: 'num' }, String(lineNumber(line))),
    html('span', {}, line.name));
  if (banner) {
    banner.classList.add('line-banner');
    root.classList.add('has-banner');
    root.append(banner);
  } else if (frame) root.append(html('div', { class: 'line-frame' }, frame));
  root.append(html('div', { class: 'line-main' }, head, list));
  el.append(root);

  let current = states;
  let size = '';
  const isWide = () => root.clientWidth >= 720;
  // 52 keeps a 44 px target with 8 px between targets.
  const rowHeight = () => Math.max(52, Math.min(76, Math.floor(list.clientHeight / line.stations.length) || 52));

  function render() {
    const wide = isWide();
    const row = rowHeight();
    size = `${wide}:${row}`;
    const count = line.stations.length;
    const points = lineStations(count, row, wide);
    const focused = list.contains(document.activeElement) ? document.activeElement.dataset.station : null;

    const width = Math.max(...points.map((p) => p[0])) + 20;
    const track = svg('svg', { class: 'line-track', width, height: row * count, 'aria-hidden': 'true' });
    const d = pathD(points, 16);
    if (root.classList.contains('is-cased')) track.append(svg('path', { class: 'casing', d }));
    track.append(svg('path', { class: 'track', d }));
    points.forEach((p, i) => track.append(stationMark(p, 12, current[line.stations[i].id])));

    const buttons = line.stations.map((station, i) => {
      const state = current[station.id] ?? 'new';
      const play = PLAY[station.play];
      const word = play ? t(`play.${station.play}`, play.word) : station.play;
      const button = html('button', {
        type: 'button', class: 'line-station', 'data-station': station.id,
        'data-ga-action': `station:${station.id}`,
        'aria-label': fill(t('line.stationLabel', 'Station {n}, {title}, {play}, {state}'), {
          n: i + 1, title: station.title, play: word, state: t(`state.${state}`, STATE_WORD[state]),
        }),
      });
      button.style.top = `${i * row + 4}px`;
      button.style.left = `${points[i][0] - 20}px`;
      button.style.height = `${row - 8}px`;
      const shape = svg('svg', { class: 'kind-shape', viewBox: '0 0 12 12', 'aria-hidden': 'true' },
        svg('path', { d: play?.d ?? PLAY.workshop.d }));
      button.append(
        html('span', { class: 'num' }, String(i + 1)),
        html('span', { class: 'text' },
          html('span', { class: 'title' }, station.title),
          html('span', { class: 'kind' }, shape, word)),
      );
      const thumb = thumbs[station.id];
      if (thumb) {
        thumb.width = thumb.height = Math.min(wide ? 56 : 40, row - 12);
        button.append(thumb);
      }
      button.addEventListener('click', () => onStation?.(station.id));
      return button;
    });

    list.replaceChildren(track, ...buttons);
    if (focused) list.querySelector(`[data-station="${focused}"]`)?.focus();
  }

  list.addEventListener('keydown', (e) => {
    const all = [...list.querySelectorAll('.line-station')];
    const at = all.indexOf(document.activeElement);
    let to = null;
    if (e.key in STEP) to = Math.max(0, Math.min(all.length - 1, at + STEP[e.key]));
    if (e.key === 'Home') to = 0;
    if (e.key === 'End') to = all.length - 1;
    if (to === null) return;
    e.preventDefault();
    all[to].focus();
  });

  render();
  const observer = new ResizeObserver(() => {
    if (`${isWide()}:${rowHeight()}` !== size) render();
  });
  observer.observe(list);
  observer.observe(root);

  return {
    update(next) {
      current = next;
      render();
    },
    destroy() {
      observer.disconnect();
      root.remove();
    },
  };
}
