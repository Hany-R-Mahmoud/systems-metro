import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lineDone, nextStation, nextStep, states, suggestedLine } from '../../systems-metro/game/src/seq/station.js';

const curriculum = { lines: [{ id: 'L01', stations: [{ id: 'L01-S01' }, { id: 'L01-S02' }] }] };
const stations = { 'L01-S01': [{ required: true }, { required: false }] };
const save = (done, seen = []) => ({ done, seen, best: {} });

test('states: optional steps do not hold back done, no content is never done', () => {
  const s = save(['L01-S01#0', 'L01-S02#0'], ['L01-S02']);
  assert.deepEqual(states(curriculum, stations, s), { 'L01-S01': 'done', 'L01-S02': 'seen' });
  assert.equal(lineDone(curriculum.lines[0], stations, s), false);
  assert.equal(suggestedLine(curriculum, stations, s), 'L01');
});

test('nextStep and lineDone', () => {
  assert.equal(nextStep('L01-S01', stations, save([])), 0);
  assert.equal(nextStep('L01-S01', stations, save(['L01-S01#0'])), 1);
  assert.equal(nextStep('L01-S01', stations, save(['L01-S01#0', 'L01-S01#1'])), null);
  const all = { ...stations, 'L01-S02': [{}] };
  const s = save(['L01-S01#0', 'L01-S02#0']);
  assert.equal(lineDone(curriculum.lines[0], all, s), true);
  assert.equal(suggestedLine(curriculum, all, s), null);
});

test('a save from before a line grew: everything done stays done, one station is left', async () => {
  const { decode, encode } = await import('../../systems-metro/game/src/seq/transfer.js');
  const grown = { lines: [{ id: 'L01', stations: [...curriculum.lines[0].stations, { id: 'L01-S03' }] }] };
  const all = { ...stations, 'L01-S02': [{}], 'L01-S03': [{ required: true }] };
  const { ok, data } = decode(encode({ v: 1, ...save(['L01-S01#0', 'L01-S02#0'], ['L01-S01', 'L01-S02']) }));
  assert.equal(ok, true);
  assert.deepEqual(states(grown, all, data), { 'L01-S01': 'done', 'L01-S02': 'done', 'L01-S03': 'new' });
  assert.equal(lineDone(grown.lines[0], all, data), false);
  assert.equal(suggestedLine(grown, all, data), 'L01');
});

test('nextStation recommends L01-S02 after required L01-S01#0 even without optional practices', () => {
  const all = { ...stations, 'L01-S02': [{ required: true }] };
  const s = save(['L01-S01#0'], ['L01-S01']);
  assert.equal(nextStation(curriculum, all, s, 'L01-S01').id, 'L01-S02');
  assert.equal(nextStation(curriculum, all, s, null).id, 'L01-S02');
  const full = save(['L01-S01#0', 'L01-S02#0'], ['L01-S01', 'L01-S02']);
  assert.equal(nextStation(curriculum, all, full, 'L01-S02'), undefined);
});
