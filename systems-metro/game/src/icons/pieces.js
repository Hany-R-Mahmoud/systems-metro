// The 17 pieces, drawn on a 48 px grid with 3 px of free margin.

const NS = 'http://www.w3.org/2000/svg';
const ACCENT = 'var(--piece-accent, var(--concrete))';

// A part is [path, fill]. Parts paint in order, so a filled part hides what is behind it.
const line = (d) => [d, 'none'];
const body = (d) => [d, 'var(--tile)'];
const accent = (d) => [d, ACCENT];
const ink = (d) => [d, 'var(--ink)'];
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

// Eight teeth around the centre.
const gear = 'M' + Array.from({ length: 8 }, (_, i) =>
  [[-17, 15], [-11, 19.5], [11, 19.5], [17, 15]].map(([turn, r]) => {
    const a = ((i * 45 + turn) * Math.PI) / 180;
    return `${(24 + r * Math.cos(a)).toFixed(1)} ${(24 + r * Math.sin(a)).toFixed(1)}`;
  }).join('L')).join('L') + 'Z';

const ART = {
  client: [
    body('M13 4.5h22v39H13Z'),
    accent('M18 11h12v23H18Z'),
    line('M21 39h6'),
  ],
  dns: [
    line('M24 4.5v39M15 43.5h18'),
    accent('M7 8h29l7 6.5-7 6.5H7Z'),
    body('M41 26H12l-7 6.5 7 6.5h29Z'),
  ],
  cdn: [
    line('M11 11l26 26M37 11L11 37'),
    accent(circle(24, 24, 8)),
    body(circle(10, 10, 5.5)),
    body(circle(38, 10, 5.5)),
    body(circle(10, 38, 5.5)),
    body(circle(38, 38, 5.5)),
  ],
  balancer: [
    line('M4.5 24H43M15 24L26 11h17M15 24l11 13h17'),
    line('M38.5 6.5L43 11l-4.5 4.5M38.5 19.5L43 24l-4.5 4.5M38.5 32.5L43 37l-4.5 4.5'),
    accent(circle(14, 24, 6.5)),
  ],
  gateway: [
    accent('M5 43.5V16L16 5h16l11 11v27.5h-9V20l-5-5H19l-5 5v23.5Z'),
    line('M17 32h13M25 26l6 6-6 6'),
  ],
  // a block seen from a corner: no triangle, which reads as "play"
  service: [
    body('M24 4.5L41 14v20l-17 9.5L7 34V14Z'),
    accent('M7 14l17-9.5L41 14l-17 9.5Z'),
    line('M24 23.5v20'),
  ],
  cache: [
    accent('M24 4.5L12 22h9l-3 11 18-19h-10l4-9.5Z'),
    body('M4.5 37h39v6.5h-39Z'),
  ],
  database: [
    body('M9 10.5v27c0 8 30 8 30 0v-27'),
    line('M9 24c0 8 30 8 30 0'),
    accent('M9 10.5c0-8 30-8 30 0s-30 8-30 0Z'),
  ],
  replica: [
    body('M20 10v20c0 7 23.5 7 23.5 0V10'),
    body('M20 10c0-7 23.5-7 23.5 0s-23.5 7-23.5 0Z'),
    body('M4.5 23v15.5c0 6.7 25 6.7 25 0V23'),
    accent('M4.5 23c0-6.7 25-6.7 25 0s-25 6.7-25 0Z'),
  ],
  queue: [
    line('M4.5 12h39M4.5 36h39'),
    body('M4.5 19h9v10h-9Z'),
    body('M19.5 19h9v10h-9Z'),
    accent('M34.5 19h9v10h-9Z'),
  ],
  worker: [
    body(gear),
    accent(circle(24, 24, 7)),
  ],
  store: [
    body('M10 24V8h9l5 5v11'),
    accent('M24 24V13h13v11'),
    body('M4.5 22h39L39 43.5H9Z'),
    line('M18 31h12'),
  ],
  search: [
    line('M4.5 7h37M4.5 18h11M4.5 29h7M4.5 40h16'),
    accent(circle(28, 26, 12)),
    line('M36.5 34.5l7 7'),
  ],
  lock: [
    line('M14 21v-6.5a10 10 0 0 1 20 0V21'),
    accent('M8 21h32v22.5H8Z'),
    ink(circle(24, 29.5, 3)),
    line('M24 30v7'),
  ],
  clock: [
    body(circle(24, 24, 19.5)),
    line('M24 8.5v3M39.5 24h-3M24 39.5v-3M8.5 24h3'),
    line('M24 14v10l7 7'),
  ],
  monitor: [
    body('M4.5 6h39v29h-39Z'),
    line('M24 35v8.5M14 43.5h20'),
    line('M9 22h8l4-9 6 16 4-7h8'),
  ],
  zone: [
    line('M4.5 13V4.5H13M35 4.5h8.5V13M43.5 35v8.5H35M13 43.5H4.5V35'),
    line('M20 4.5h8M43.5 20v8M28 43.5h-8M4.5 28v-8'),
  ],
};

/** The piece names, in contract order. */
export const PIECES = Object.freeze(Object.keys(ART));

/**
 * A new icon for one piece, sized by CSS.
 * @param {string} name one of PIECES
 * @returns {SVGElement}
 */
export function pieceSvg(name) {
  if (!Object.hasOwn(ART, name)) throw new Error(`Unknown piece: ${name}`);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('style', 'stroke:var(--ink);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round');
  for (const [d, fill] of ART[name]) {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('style', `fill:${fill}`);
    svg.appendChild(path);
  }
  return svg;
}
