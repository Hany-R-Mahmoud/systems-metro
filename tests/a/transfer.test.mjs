import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { decode, encode, merge, summary } from '../../systems-metro/game/src/seq/transfer.js';

const file = JSON.parse(readFileSync(new URL('../../content/transfer-code.json', import.meta.url), 'utf8'));

test('every sample encodes to its code and decodes back', () => {
  assert.ok(file.samples.length >= 4);
  for (const { progress, code } of file.samples) {
    assert.equal(encode(progress), code);
    assert.deepEqual(decode(`  ${code}\n`), { ok: true, data: progress });
  }
});

test('merge of two samples matches the oracle', () => {
  const [a, b] = file.mergedFrom.map((i) => file.samples[i].progress);
  assert.deepEqual(merge(a, b), file.merged);
  assert.deepEqual(merge(b, a), file.merged);
  assert.equal(encode(merge(a, b)), file.mergedCode);
});

test('every reject is refused with its reason', () => {
  assert.ok(file.rejects.length >= 8);
  for (const { name, code, error } of file.rejects) {
    assert.deepEqual(decode(code), { ok: false, error }, name);
  }
  assert.equal({}.done, undefined);
});

test('bad input never throws; a code over 64 KB is refused before parsing', () => {
  for (const x of [undefined, null, 5, {}, Object.create(null), 'SM1-', 'SM1--00000000', 'SM1-a-00000000']) {
    assert.equal(decode(x).ok, false);
  }
  assert.deepEqual(decode(`SM1-${'A'.repeat(64 * 1024)}-00000000`), { ok: false, error: 'size' });
});

test('summary counts stations, steps and families', () => {
  assert.deepEqual(summary(file.samples[0].progress), { stations: 0, steps: 0, families: 0 });
  assert.deepEqual(summary(file.samples[3].progress), { stations: 3, steps: 2, families: 3 });
});
