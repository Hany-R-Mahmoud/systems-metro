import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lineDone, nextStep, states, suggestedLine } from '../../systems-metro/game/src/seq/station.js';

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
