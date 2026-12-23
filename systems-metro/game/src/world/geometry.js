// Pure geometry for the metro map and the line view. No DOM.

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const toward = (a, b, d) => {
  const k = d / dist(a, b);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
};
const fmt = (p) => `${+p[0].toFixed(2)} ${+p[1].toFixed(2)}`;

export function segments(points, closed = false) {
  const out = points.slice(1).map((p, i) => [points[i], p]);
  if (closed) out.push([points.at(-1), points[0]]);
  return out;
}

export const pathLength = (points, closed = false) =>
  segments(points, closed).reduce((sum, [a, b]) => sum + dist(a, b), 0);

export function pathD(points, radius = 0, closed = false) {
  const n = points.length;
  let d = '';
  points.forEach((p, i) => {
    const corner = radius > 0 && n > 2 && (closed || (i > 0 && i < n - 1));
    if (!corner) {
      d += `${d ? 'L' : 'M'}${fmt(p)}`;
      return;
    }
    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];
    const before = toward(p, prev, Math.min(radius, dist(p, prev) / 2));
    const after = toward(p, next, Math.min(radius, dist(p, next) / 2));
    d += `${d ? 'L' : 'M'}${fmt(before)}Q${fmt(p)} ${fmt(after)}`;
  });
  return closed ? `${d}Z` : d;
}

export function pointAt(points, at, closed = false) {
  let left = at;
  const all = segments(points, closed);
  for (const [a, b] of all) {
    const len = dist(a, b);
    if (left <= len) return toward(a, b, left);
    left -= len;
  }
  return all.at(-1)[1];
}

// Open path: the first station sits `inset` from the start, the last on the end.
// Closed path: `inset` shifts where the even spacing begins.
export function stationPoints(points, count, { closed = false, inset = 0 } = {}) {
  const total = pathLength(points, closed);
  return Array.from({ length: count }, (_, i) => {
    let at;
    if (closed) at = (inset + (total * i) / count) % total;
    else if (count === 1) at = (inset + total) / 2;
    else at = inset + ((total - inset) * i) / (count - 1);
    return pointAt(points, at, closed);
  });
}

// A straight run below the drawing for a line that has no route of its own.
export function fallbackRoute(index, [width, height]) {
  const y = height + 30 + index * 40;
  return { points: [[30, y], [width - 70, y]], inset: 0, label: 'right' };
}

export function badgeAt(route, gap) {
  if (route.badge) return route.badge;
  const end = route.points.at(-1);
  return toward(end, route.points.at(-2), -gap);
}

export const isOctilinear = (points, closed = false) =>
  segments(points, closed).every(([a, b]) => {
    const dx = Math.abs(b[0] - a[0]);
    const dy = Math.abs(b[1] - a[1]);
    return dx < 0.01 || dy < 0.01 || Math.abs(dx - dy) < 0.01;
  });

// Where two segments cross or touch; null when apart or parallel.
export function meet([a, b], [c, d]) {
  const rx = b[0] - a[0];
  const ry = b[1] - a[1];
  const sx = d[0] - c[0];
  const sy = d[1] - c[1];
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
  const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
  if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) return null;
  return [a[0] + rx * t, a[1] + ry * t];
}

export function meetings(one, two) {
  const out = [];
  for (const s of segments(one.points, one.closed)) {
    for (const r of segments(two.points, two.closed)) {
      const p = meet(s, r);
      if (p && !out.some((q) => dist(p, q) < 0.5)) out.push(p);
    }
  }
  return out;
}

// Stations of different lines closer than `min`, unless both are at the same interchange.
export function clashes(lines, min = 20) {
  const bad = [];
  lines.forEach((a, i) => {
    for (const b of lines.slice(i + 1)) {
      const shared = meetings(a.route, b.route);
      for (const p of a.stations) {
        for (const q of b.stations) {
          if (dist(p, q) >= min) continue;
          if (shared.some((m) => dist(m, p) < min && dist(m, q) < min)) continue;
          bad.push([a.id, b.id, +dist(p, q).toFixed(1)]);
        }
      }
    }
  });
  return bad;
}

export const inside = ([x, y], [width, height], margin = 0) =>
  x >= margin && y >= margin && x <= width - margin && y <= height - margin;

// The line view: one straight run on a phone; on a wide screen the run steps
// sideways at 45 degrees after every third station.
export function lineStations(count, rowHeight, wide) {
  return Array.from({ length: count }, (_, i) => [
    20 + (wide ? Math.floor(i / 3) * rowHeight : 0),
    i * rowHeight + rowHeight / 2,
  ]);
}

// True when white text on this colour reaches 4.5:1; otherwise use ink.
export function takesLightText(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05) >= 4.5;
}
