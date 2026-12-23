// node tests/c/format-check.mjs
import assert from 'node:assert/strict';
import { compare, shorten } from '../../systems-metro/game/src/play/build/format.js';

assert.equal(shorten('0.999899990001', '>='), '0.9998999');
assert.equal(shorten('0.9899999901', '>='), '0.98999'); // never rounds up to 0.999
assert.equal(shorten('0.998999999999', '>='), '0.998999');
assert.equal(shorten('40.0000001', '<='), '40.0000001'); // leading zeros are kept
assert.equal(shorten('31.666666666', '<='), '31.6667');
assert.equal(shorten('666.666667', '>='), '666.6666');
assert.equal(shorten('31.6', '<='), '31.6');
assert.equal(shorten(460), '460');
assert.equal(shorten('never', '<='), 'never');
// a missed target never reads as equal to its limit
assert.deepEqual(compare({ actual: '0.123457', limit: '0.123456', op: '<=', ok: false }), ['0.123457', '0.123456']);
assert.deepEqual(compare({ actual: '40.00000001', limit: '40', op: '<=', ok: false }), ['40.00000001', '40']);
assert.equal(shorten(`0.${'9'.repeat(40)}`, '>='), '0.9999999999');
assert.deepEqual(compare({ actual: '0.999899990001', limit: '0.9999', op: '>=', ok: false }), ['0.9998999', '0.9999']);
assert.deepEqual(compare({ actual: '0.999999990001', limit: '0.99999999', op: '>=', ok: true }), ['0.9999999', '0.9999999']);
console.log('format ok');
