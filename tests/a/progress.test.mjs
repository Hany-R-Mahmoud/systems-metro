import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addedCounts, doneCounts } from '../../systems-metro/game/src/ui/progress.js';
import { groupSources } from '../../systems-metro/game/src/ui/credits.js';
import { merge, summary } from '../../systems-metro/game/src/seq/transfer.js';

const curriculum = {
  lines: [
    { stations: [{ id: 'L01-S01' }, { id: 'L01-S02', steps: [{}, {}, { required: false }] }] },
    { stations: [{ id: 'L02-S01' }] },
  ],
};

test('a station needs every required step, a line every station', () => {
  assert.deepEqual(doneCounts(curriculum, ['L01-S01#0', 'L01-S02#0']),
    { stations: 1, stationTotal: 3, lines: 0, lineTotal: 2 });
  assert.deepEqual(doneCounts(curriculum, ['L01-S01#0', 'L01-S02#0', 'L01-S02#1']),
    { stations: 2, stationTotal: 3, lines: 1, lineTotal: 2 });
});

test('counts only what an import added', () => {
  const before = { v: 1, done: ['L01-S01#0'], seen: ['L01-S01'], best: { 'lru-evict': 3 } };
  const after = merge(before, { v: 1, done: ['L02-S01#0'], seen: [], best: { 'lru-evict': 2, availability: 1 } });
  assert.deepEqual(addedCounts(before, after, summary), { stations: 1, steps: 1, families: 1 });
});

test('groups sources by publisher and links https only', () => {
  const groups = groupSources([
    { publisher: 'Zed, Second', url: 'http://example.com/2' },
    { publisher: 'Zed, First', url: 'https://example.com/1' },
    { publisher: 'Zed, First', url: 'https://example.com/1' },
    { publisher: 'Model', summary: 'Our model.', url: 'data/contract.md' },
    { publisher: 'Bad', url: 'javascript:alert(1)' },
  ]);
  assert.deepEqual(groups, [
    { name: 'Bad', items: [{ title: 'Bad', url: null }] },
    { name: 'Model', items: [{ title: 'Our model.', url: null }] },
    { name: 'Zed', items: [{ title: 'First', url: 'https://example.com/1' }, { title: 'Second', url: null }] },
  ]);
});

test('credits preserve distinct URLs for repeated titles and all source notes/scopes for an identical row', () => {
  const [group] = groupSources([
    { publisher: 'Docs, Networking', url: 'https://example.com/a', summary: 'Route selection', scope: 'K101' },
    { publisher: 'Docs, Networking', url: 'https://example.com/a', summary: 'Health probes', scope: 'K201' },
    { publisher: 'Docs, Networking', url: 'https://example.com/b', summary: 'TLS termination', scope: 'K301' },
  ]);
  assert.deepEqual(group.items, [
    { title: 'Networking', url: 'https://example.com/a', notes: ['Route selection', 'Health probes'], scopes: ['K101', 'K201'] },
    { title: 'Networking', url: 'https://example.com/b', notes: ['TLS termination'], scopes: ['K301'] },
  ]);
});
