import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../systems-metro/game/src/game.js';
import { createStore } from '../../systems-metro/game/src/save.js';

function setup(seed = 7) {
  const content = {
    curriculum: { lines: [{ id: 'L01', stations: [{ id: 'L01-S01', title: 'A' }] }] },
    stations: { 'L01-S01': [{ family: 'sum', tag: 't', required: true }, { family: 'sum', tag: 't', required: true }] },
    station: async () => ({ steps: [{ first: 'two' }, {}] }),
    family: async () => ({
      cases: [{ id: 'one', tag: 't' }, { id: 'two', tag: 't' }],
      generate: (s, tag) => ({ id: `g${s}`, tag }),
    }),
  };
  const save = createStore();
  save.scratch(true);
  return { save, game: createGame({ content, save, seed }) };
}

async function toPlay(game) {
  game.act('station:L01-S01');
  await game.act('start');
}

test('first case, wrong then retry, steps, lineEnd once', async () => {
  const { game, save } = setup();
  await toPlay(game);
  assert.equal(game.state.case.id, 'two');
  assert.deepEqual(save.read().seen, ['L01-S01']);
  game.act('submit', { ok: false });
  assert.equal(game.state.screen, 'ruling');
  assert.equal(game.act('next'), false);
  await game.act('retry');
  assert.equal(game.state.attempt, 1);
  assert.match(game.state.case.id, /^g/);
  game.act('submit', { ok: true });
  await game.act('next');
  assert.equal(game.state.step, 1);
  game.act('submit', { ok: true });
  assert.equal(game.state.justCompleted, 'L01');
  game.act('next');
  assert.equal(game.state.screen, 'lineEnd');
  game.act('next');
  assert.equal(game.state.screen, 'network'); // its only line was the last one
  game.act('next');
  assert.equal(game.state.screen, 'map');
  assert.deepEqual(save.read().done, ['L01-S01#0', 'L01-S01#1']);
  assert.equal(save.read().best.sum, 2);

  // A replay is generated and does not repeat lineEnd.
  await toPlay(game);
  assert.equal(game.state.attempt, 1);
  game.act('submit', { ok: true });
  await game.act('next');
  game.act('submit', { ok: true });
  game.act('next');
  assert.equal(game.state.screen, 'line');
});

test('same seed gives the same case; a wrong answer writes nothing; snapshot restores', async () => {
  const a = setup();
  const b = setup();
  for (const { game } of [a, b]) {
    await toPlay(game);
    game.act('submit', { ok: false });
    await game.act('retry');
  }
  assert.deepEqual(a.game.state, b.game.state);
  assert.deepEqual(a.save.read().done, []);
  const snap = a.game.snapshot();
  a.game.act('open:map');
  a.game.restore(snap);
  assert.deepEqual(a.game.state, b.game.state);
});

test('only a visit that reopened a finished station asks for level 1, on every attempt', async () => {
  const levels = [];
  const save = createStore();
  save.scratch(true);
  const game = createGame({
    save,
    seed: 3,
    content: {
      curriculum: { lines: [{ id: 'L01', stations: [{ id: 'L01-S01', title: 'A' }] }] },
      stations: { 'L01-S01': [{ family: 'sum', tag: 't', required: true }] },
      station: async () => ({ steps: [{}] }),
      family: async () => ({
        cases: [{ id: 'one', tag: 't' }],
        generate: (s, tag, level) => { levels.push(level); return { id: `g${s}`, tag }; },
      }),
    },
  });
  await toPlay(game);
  game.act('submit', { ok: false });
  await game.act('retry');
  game.act('submit', { ok: true });
  game.act('next');
  assert.deepEqual(levels, [0]);
  game.act('back');
  game.act('station:L01-S01');
  await game.act('start');
  game.act('submit', { ok: false });
  await game.act('retry');
  assert.deepEqual(levels, [0, 1, 1]);
});

test('how to play: after Start on an untouched save only, and from the menu', async () => {
  const { game } = setup();
  game.act('open:map');
  assert.equal(game.state.screen, 'map', 'an address or Back does not show it');
  game.act('open:title');
  game.act('open:map', { start: true });
  assert.equal(game.state.screen, 'howto');
  assert.deepEqual(game.legal().map((a) => a.id), ['next', 'back', 'open:map']);
  game.act('next');
  assert.equal(game.state.screen, 'map');
  game.act('line:L01');
  game.act('open:howto');
  game.act('next');
  assert.equal(game.state.screen, 'line');

  await toPlay(game); // the station is now seen
  game.act('open:title');
  game.act('open:map', { start: true });
  assert.equal(game.state.screen, 'map');
});

test('the network card follows the last line-complete card, once', async () => {
  for (const leave of ['next', 'open:map']) {
    const { game } = setup();
    await toPlay(game);
    game.act('submit', { ok: true });
    await game.act('next');
    game.act('submit', { ok: true });
    game.act('next');
    assert.equal(game.state.screen, 'lineEnd');
    game.act(leave);
    assert.equal(game.state.screen, 'network');
    game.act('next');
    assert.equal(game.state.screen, 'map');

    // Replaying the finished station completes nothing again.
    await toPlay(game);
    game.act('submit', { ok: true });
    await game.act('next');
    game.act('submit', { ok: true });
    game.act('next');
    assert.equal(game.state.screen, 'line');
  }
});

test('optional practices do not gate progress, preserve legacy saves, and generate from attempt 0 at current difficulty', async () => {
  const calls = [];
  const save = createStore();
  save.scratch(true);
  const game = createGame({
    save,
    seed: 11,
    content: {
      curriculum: { lines: [{ id: 'L01', stations: [{ id: 'L01-S01', title: 'DNS' }, { id: 'L01-S02', title: 'Layers' }] }] },
      stations: {
        'L01-S01': [
          { family: 'dns-lookup', tag: 'dns-lookup', required: true },
          { family: 'dns-lookup', tag: 'dns-lookup', required: false },
          { family: 'dns-lookup', tag: 'dns-lookup', required: false },
          { family: 'dns-lookup', tag: 'dns-lookup', required: false },
        ],
        'L01-S02': [{ family: 'layers', tag: 't', required: true }],
      },
      station: async () => ({
        steps: [
          { first: 'cold' },
          { first: 'fresh' },
          { first: 'expired' },
          {},
        ],
      }),
      family: async () => ({
        cases: [
          { id: 'cold', tag: 'dns-lookup' },
          { id: 'fresh', tag: 'dns-lookup' },
          { id: 'expired', tag: 'dns-lookup' },
        ],
        generate: (s, tag, level) => {
          calls.push(level);
          return { id: `gen-${level}-${s}`, tag };
        },
      }),
    },
  });

  // First visit: level 0 throughout.
  await toPlay(game);
  assert.equal(game.state.case.id, 'cold');
  game.act('submit', { ok: true });
  assert.deepEqual(game.legal().map((a) => a.id), ['next', 'practice', 'back', 'open:map']);
  await game.act('practice');
  assert.equal(game.state.case.id, 'fresh');
  game.act('submit', { ok: true });
  await game.act('practice');
  assert.equal(game.state.case.id, 'expired');
  game.act('submit', { ok: true });
  await game.act('practice');
  assert.match(game.state.case.id, /^gen-0-/);
  assert.deepEqual(calls, [0]);

  // Revisit of legacy completed station (`L01-S01#0` only): level 1 on optional retries and final practice from attempt 0.
  calls.length = 0;
  save.write(() => ({ seen: ['L01-S01'], done: ['L01-S01#0'], best: {} }));
  game.act('station:L01-S01');
  await game.act('start');
  assert.match(game.state.case.id, /^gen-1-/);
  game.act('submit', { ok: true });
  await game.act('practice');
  assert.equal(game.state.case.id, 'fresh');
  game.act('submit', { ok: false });
  await game.act('retry');
  assert.match(game.state.case.id, /^gen-1-/);
  game.act('submit', { ok: true });
  await game.act('practice');
  assert.equal(game.state.case.id, 'expired');
  game.act('submit', { ok: true });
  await game.act('practice');
  assert.match(game.state.case.id, /^gen-1-/);
  assert.deepEqual(calls, [1, 1, 1]);
});
