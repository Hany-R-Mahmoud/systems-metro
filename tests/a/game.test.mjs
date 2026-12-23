import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../systems-metro/game/src/game.js';
import { createStore } from '../../systems-metro/game/src/save.js';
import * as answering from '../../systems-metro/game/src/play/answer.js';
import { stubJudge } from '../../systems-metro/game/src/ui/stub-play.js';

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

test('same seed gives the same case; not judged writes nothing; snapshot restores', async () => {
  const a = setup();
  const b = setup();
  for (const { game } of [a, b]) {
    await toPlay(game);
    game.act('submit', { ok: null });
    await game.act('retry');
  }
  assert.deepEqual(a.game.state, b.game.state);
  assert.deepEqual(a.save.read().done, []);
  const snap = a.game.snapshot();
  a.game.act('open:map');
  a.game.restore(snap);
  assert.deepEqual(a.game.state, b.game.state);
});

test('the stub judges a gold case through answer.js, on its first tray', async () => {
  const dir = new URL('../../content/families/lru-evict/', import.meta.url);
  const read = async (name) => (await import(new URL(name, dir), { with: { type: 'json' } })).default;
  const family = await read('family.json');
  const module = await import(new URL('solve.js', dir));
  const c = (await read('cases.json')).cases.find((x) => x.id === 'lru-02');
  const judge = (answer) => stubJudge(answering, { family, module, case: c, answer });
  assert.deepEqual(judge(['B']), { correct: true, expected: ['B'] });
  assert.equal(judge(['A']).correct, false);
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
