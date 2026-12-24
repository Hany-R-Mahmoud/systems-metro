// The metro map: all lines and station rings as SVG. On a tall screen the line names
// sit in a list under the drawing, and that list holds the keyboard controls.
import { layoutMap } from './routes.js';
import { badgeAt, pathD, stationPoints, takesLightText } from './geometry.js';

export const fallbackT = (key, fallback) => fallback;

export function fill(text, values) {
  return text.replace(/\{(\w+)\}/g, (_, k) => values[k]);
}

export function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

export function html(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

export const lineNumber = (line) => Number(line.id.slice(1));
export const lineColour = (line) => `var(--line-${line.id.slice(1)}, ${line.hex})`;
export const lineText = (line) => (takesLightText(line.hex) ? 'var(--paper)' : 'var(--ink)');

// Shape carries the state: ring, ring with a dot, filled ring with a tick.
export function stationMark([x, y], r, state = 'new') {
  const g = svg('g', { class: `station-mark is-${state}`, transform: `translate(${x} ${y})` });
  g.append(svg('circle', { r }));
  if (state === 'seen') g.append(svg('circle', { class: 'dot', r: r * 0.42 }));
  if (state === 'done') {
    g.append(svg('path', { d: `M${-r * 0.55} 0L${-r * 0.12} ${r * 0.42}L${r * 0.58} ${-r * 0.38}` }));
  }
  return g;
}

export function mountMap(el, { curriculum, states = {}, suggested = null, onLine, t = fallbackT }) {
  const lines = curriculum.lines;
  const root = html('div', { class: 'world-map' });
  el.append(root);
  let current = states;
  let kind = null;

  const pickKind = () => {
    const w = el.clientWidth || window.innerWidth;
    const h = el.clientHeight || window.innerHeight;
    return w < 720 || w < h * 0.9 ? 'tall' : 'wide';
  };

  const label = (line) => {
    const done = line.stations.filter((s) => current[s.id] === 'done').length;
    const text = fill(t('map.lineLabel', 'Line {n}, {name}, {done} of {total} stations done'), {
      n: lineNumber(line), name: line.name, done, total: line.stations.length,
    });
    return line.id === suggested ? `${text}, ${t('map.suggested', 'suggested next')}` : text;
  };

  const open = (line) => onLine?.(line.id);

  function drawLine(line, layout) {
    const route = layout.routes[line.id];
    const isWide = kind === 'wide';
    const d = pathD(route.points, isWide ? 24 : 14, route.closed);
    const g = svg('g', { class: 'map-line', 'data-line': line.id });
    g.style.setProperty('--line', lineColour(line));
    g.style.setProperty('--line-text', lineText(line));
    if (line.id === suggested) g.classList.add('is-suggested');
    if (['L04', 'L13'].includes(line.id)) g.classList.add('is-cased');

    g.append(svg('path', { class: 'hit', d }));
    if (g.classList.contains('is-cased')) g.append(svg('path', { class: 'casing', d }));
    g.append(svg('path', { class: 'track', d }));
    stationPoints(route.points, line.stations.length, route).forEach((p, i) => {
      g.append(stationMark(p, isWide ? 6 : 4.5, current[line.stations[i].id]));
    });

    const [bx, by] = badgeAt(route, layout.badgeGap);
    const size = isWide ? 34 : 28;
    // half a touch target: the wide drawing shrinks to about 0.7 on a turned phone
    const half = isWide ? 32 : 22;
    g.append(svg('rect', { class: 'touch', x: bx - half, y: by - half, width: 2 * half, height: 2 * half }));
    g.append(svg('rect', { class: 'halo', x: bx - size / 2 - 4, y: by - size / 2 - 4, width: size + 8, height: size + 8, rx: 12 }));
    g.append(svg('rect', { class: 'badge', x: bx - size / 2, y: by - size / 2, width: size, height: size, rx: 8 }));
    g.append(svg('text', { class: 'number', x: bx, y: by }, String(lineNumber(line))));

    if (isWide && route.label) {
      const below = route.label === 'below';
      const left = route.label === 'left';
      const x = below ? bx : bx + (left ? -26 : 26);
      const y = below ? by + 38 : by;
      const anchor = below ? 'middle' : left ? 'end' : 'start';
      g.append(svg('rect', { class: 'touch', x: below ? x - 75 : left ? x - 150 : x - 4, y: y - half, width: below ? 150 : 154, height: 2 * half }));
      g.append(svg('text', { class: 'name', x, y, 'text-anchor': anchor }, line.name));
    }

    g.addEventListener('click', () => open(line));
    g.setAttribute('data-ga-action', `line:${line.id}`);
    if (isWide) {
      g.setAttribute('role', 'button');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', label(line));
      g.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        open(line);
      });
    }
    return g;
  }

  function listItem(line) {
    const button = html('button', {
      type: 'button', class: 'map-name', 'data-line': line.id,
      'data-ga-action': `line:${line.id}`, 'aria-label': label(line),
    });
    button.style.setProperty('--line', lineColour(line));
    button.style.setProperty('--line-text', lineText(line));
    if (line.id === suggested) button.classList.add('is-suggested');
    button.append(
      html('span', { class: 'num', 'aria-hidden': 'true' }, String(lineNumber(line))),
      html('span', { class: 'txt' }, line.name),
    );
    button.addEventListener('click', () => open(line));
    return html('li', {}, button);
  }

  function render() {
    kind = pickKind();
    const focused = root.contains(document.activeElement) ? document.activeElement.dataset.line : null;
    const layout = layoutMap(kind, lines);
    const drawing = svg('svg', {
      class: 'map-drawing', viewBox: `0 0 ${layout.view[0]} ${layout.view[1]}`,
      role: 'group', 'aria-label': t('map.label', 'Metro map'),
    });
    if (kind === 'tall') drawing.setAttribute('aria-hidden', 'true');
    drawing.append(...lines.map((line) => drawLine(line, layout)));
    root.className = `world-map is-${kind}`;
    root.replaceChildren(drawing);
    if (kind === 'tall') root.append(html('ul', { class: 'map-names' }, ...lines.map(listItem)));
    if (focused) root.querySelector(`[tabindex][data-line="${focused}"], button[data-line="${focused}"]`)?.focus();
  }

  render();
  const observer = new ResizeObserver(() => {
    if (pickKind() !== kind) render();
  });
  observer.observe(el);

  return {
    update(next, nextSuggested = suggested) {
      current = next;
      suggested = nextSuggested;
      render();
    },
    destroy() {
      observer.disconnect();
      root.remove();
    },
  };
}
