// Our own network drawing: line 13 is a ring, lines 1 to 12 start on it and run outward,
// numbered clockwise from the top left. No two of lines 1 to 12 meet.
// Waypoints are in view-box units; the tall view box is close to phone pixels.
import { fallbackRoute } from './geometry.js';

const ring = (points, badge, inset, label) => ({ points, closed: true, badge, inset, label });
const run = (label, inset, ...points) => ({ points, inset, label });

const wide = {
  view: [1200, 680],
  badgeGap: 26,
  routes: {
    L01: run('left', 18, [520, 240], [520, 190], [430, 100], [330, 100]),
    L02: run('right', 18, [600, 240], [600, 60]),
    L03: run('right', 18, [680, 240], [680, 190], [770, 100], [870, 100]),
    L04: run('right', 18, [730, 290], [810, 290], [915, 185], [1000, 185]),
    L05: run('right', 18, [730, 340], [1000, 340]),
    L06: run('right', 18, [730, 390], [810, 390], [915, 495], [1000, 495]),
    L07: run('right', 18, [680, 440], [680, 490], [770, 580], [870, 580]),
    L08: run('right', 18, [600, 440], [600, 620]),
    L09: run('left', 18, [520, 440], [520, 490], [430, 580], [330, 580]),
    L10: run('left', 18, [470, 390], [390, 390], [285, 495], [200, 495]),
    L11: run('left', 18, [470, 340], [200, 340]),
    L12: run('left', 18, [470, 290], [390, 290], [285, 185], [200, 185]),
    L13: ring(
      [[510, 240], [690, 240], [730, 280], [730, 400], [690, 440], [510, 440], [470, 400], [470, 280]],
      [600, 318], 40, 'below',
    ),
  },
};

const tall = {
  view: [390, 560],
  badgeGap: 22,
  routes: {
    L01: run(null, 14, [165, 190], [165, 145], [95, 75]),
    L02: run(null, 14, [195, 190], [195, 48]),
    L03: run(null, 14, [225, 190], [225, 145], [295, 75]),
    L04: run(null, 14, [245, 215], [290, 215], [360, 145], [360, 115]),
    L05: run(null, 14, [245, 280], [300, 280], [350, 330], [350, 352]),
    L06: run(null, 14, [245, 345], [270, 345], [360, 435], [360, 462]),
    L07: run(null, 14, [225, 370], [225, 415], [295, 485]),
    L08: run(null, 14, [195, 370], [195, 512]),
    L09: run(null, 14, [165, 370], [165, 415], [95, 485]),
    L10: run(null, 14, [145, 345], [120, 345], [30, 435], [30, 462]),
    L11: run(null, 14, [145, 280], [90, 280], [40, 330], [40, 352]),
    L12: run(null, 14, [145, 215], [100, 215], [30, 145], [30, 115]),
    L13: ring(
      [[165, 190], [225, 190], [245, 210], [245, 350], [225, 370], [165, 370], [145, 350], [145, 210]],
      [195, 280], 45, null,
    ),
  },
};

export const LAYOUTS = { wide, tall };

export function layoutMap(kind, lines) {
  const base = LAYOUTS[kind];
  let extra = 0;
  const routes = Object.fromEntries(lines.map((line) => [
    line.id,
    base.routes[line.id] ?? fallbackRoute(extra++, base.view),
  ]));
  const view = [base.view[0], base.view[1] + extra * 40 + (extra ? 30 : 0)];
  return { view, badgeGap: base.badgeGap, routes };
}
