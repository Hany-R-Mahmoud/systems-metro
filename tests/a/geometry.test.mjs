import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  badgeAt, clashes, inside, isOctilinear, lineStations, meetings, pathD, pathLength, stationPoints, takesLightText,
} from '../../systems-metro/game/src/world/geometry.js';
import { layoutMap } from '../../systems-metro/game/src/world/routes.js';

const { lines } = JSON.parse(readFileSync(new URL('../../data/curriculum.json', import.meta.url), 'utf8'));
// Amendment 12: one more station at the end of six lines.
for (const id of ['L01', 'L02', 'L08', 'L10', 'L11', 'L12']) lines.find((l) => l.id === id).stations.push({});
const drawn = (kind, list = lines) => {
  const layout = layoutMap(kind, list);
  return {
    layout,
    placed: list.map((l) => {
      const route = layout.routes[l.id];
      return { id: l.id, route, stations: stationPoints(route.points, l.stations.length, route) };
    }),
  };
};

for (const kind of ['wide', 'tall']) {
  test(`${kind}: straight and 45-degree runs, everything in view`, () => {
    const { layout, placed } = drawn(kind);
    assert.equal(placed.flatMap((l) => l.stations).length, 120);
    for (const { id, route, stations } of placed) {
      assert.ok(isOctilinear(route.points, route.closed), `${id} angle`);
      for (const p of [...route.points, ...stations]) assert.ok(inside(p, layout.view, 6), `${id} ${p}`);
      assert.ok(inside(badgeAt(route, layout.badgeGap), layout.view, 22), `${id} badge`);
    }
  });

  test(`${kind}: the ring is touched by every line and no other lines meet`, () => {
    const { placed } = drawn(kind);
    const ring = placed.at(-1);
    const others = placed.slice(0, -1);
    others.forEach((a, i) => {
      assert.equal(meetings(a.route, ring.route).length, 1, a.id);
      for (const b of others.slice(i + 1)) assert.deepEqual(meetings(a.route, b.route), [], `${a.id} ${b.id}`);
    });
  });

  test(`${kind}: touch targets of the line badges do not crowd each other`, () => {
    const { layout, placed } = drawn(kind);
    const badges = placed.map((l) => badgeAt(l.route, layout.badgeGap));
    badges.forEach(([x, y], i) => {
      for (const [u, v] of badges.slice(i + 1)) assert.ok(Math.max(Math.abs(x - u), Math.abs(y - v)) >= 46, `${i} ${u},${v}`);
    });
  });
}

test('stations of different lines stay 20 px apart at phone size', () => {
  assert.deepEqual(clashes(drawn('tall').placed, 20), []);
  assert.deepEqual(clashes(drawn('wide').placed, 20), []);
});

test('stations are spaced evenly by count', () => {
  assert.deepEqual(stationPoints([[0, 0], [100, 0]], 3, { inset: 20 }), [[20, 0], [60, 0], [100, 0]]);
  assert.equal(pathLength([[0, 0], [10, 0], [10, 10], [0, 10]], true), 40);
  assert.deepEqual(stationPoints([[0, 0], [10, 0], [10, 10], [0, 10]], 4, { closed: true })[2], [10, 10]);
});

test('corners are rounded', () => {
  assert.equal(pathD([[0, 0], [20, 0], [40, 20]], 5), 'M0 0L15 0Q20 0 23.54 3.54L40 20');
});

test('a line without a route gets a straight one inside the view', () => {
  const extra = { id: 'L14', stations: Array.from({ length: 9 }, () => ({})) };
  for (const kind of ['wide', 'tall']) {
    const { layout, placed } = drawn(kind, [...lines, extra]);
    for (const p of placed.at(-1).stations) assert.ok(inside(p, layout.view, 6));
  }
});

test('line view steps at 45 degrees when wide and is straight on a phone', () => {
  assert.ok(isOctilinear(lineStations(9, 70, true)));
  assert.equal(new Set(lineStations(9, 70, false).map((p) => p[0])).size, 1);
});

test('yellow and white never take light text', () => {
  assert.equal(takesLightText('#FACC15'), false);
  assert.equal(takesLightText('#FFFFFF'), false);
  assert.equal(takesLightText('#7C3AED'), true);
});
