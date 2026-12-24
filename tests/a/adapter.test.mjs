import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../systems-metro/game/src/game.js';
import { createStore } from '../../systems-metro/game/src/save.js';

test('moves work before their screen is drawn, and the title is not a dead end', async () => {
  globalThis.window = {};
  globalThis.document = { querySelector: () => null, querySelectorAll: () => [] };
  const { installAdapter } = await import('../../systems-metro/game/src/ga-adapter.js');
  const content = {
    curriculum: { lines: [{ id: 'L01', name: 'One', stations: [{ id: 'L01-S01', title: 'A' }] }] },
    stations: { 'L01-S01': [{ family: 'sum', tag: 't' }] },
    station: async () => ({ steps: [{}] }),
    family: async () => ({ cases: [{ id: 'one', tag: 't' }], generate: (s, tag) => ({ id: `g${s}`, tag }) }),
  };
  const store = createStore();
  const game = createGame({ content, save: store });
  installAdapter({ game, content, store, hook: false });
  const ga = window.__GA__;
  const walk = () => {
    ga.reset(3);
    const start = JSON.stringify(ga.state());
    const screens = ['open:map', 'back', 'open:map', 'next', 'line:L01'].map((id) => {
      assert.ok(ga.legalActions().some((a) => a.id === id), `${id} on ${ga.state().screen}`);
      ga.step({ id });
      return ga.state().screen;
    });
    return { start, screens, end: JSON.stringify(ga.state()) };
  };
  const first = walk();
  assert.deepEqual(first.screens, ['howto', 'title', 'howto', 'map', 'line']);
  assert.deepEqual(walk(), first);
  const snap = ga.snapshot();
  ga.step({ id: 'station:L01-S01' });
  ga.restore(snap);
  assert.equal(JSON.stringify(ga.state()), first.end);
});
