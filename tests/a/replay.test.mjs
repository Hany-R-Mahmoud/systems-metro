import test from 'node:test';
import assert from 'node:assert/strict';
import { replayEnded } from '../../systems-metro/game/src/ui/play-host.js';

const boom = () => { throw new Error('boom'); };
const played = { replay: async () => ({ ended: true }) };

test('a replay that throws still gives the ruling', async (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  assert.equal(await replayEnded({ replay: boom }, {}, {}, null), true);
  assert.equal(await replayEnded({ replay: () => Promise.reject(new Error('boom')) }, {}, {}, null), true);
  assert.equal(await replayEnded(played, { replay: boom }, {}, null), true);
  assert.equal(warn.mock.callCount(), 3);
});

test('a replay that ends, is cut short or is missing', async () => {
  assert.equal(await replayEnded(played, {}, {}, null), true);
  assert.equal(await replayEnded({ replay: async () => ({ ended: false }) }, {}, {}, null), false);
  assert.equal(await replayEnded({}, { replay: boom }, {}, null), true);
});
