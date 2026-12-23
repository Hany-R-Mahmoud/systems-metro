import assert from 'node:assert/strict';
import { shorten } from '../../play/build/format.js';

assert.equal(shorten('0.999899990001', '>='), '0.9998999');
assert.equal(shorten('0.9899999901', '>='), '0.98999'); // never rounds up to 0.999
assert.equal(shorten('0.998999999999', '>='), '0.998999');
assert.equal(shorten('40.0000001', '<='), '40.0000001'); // leading zeros are kept
assert.equal(shorten('31.666666666', '<='), '31.6667');
assert.equal(shorten('666.666667', '>='), '666.6666');
assert.equal(shorten('31.6', '<='), '31.6');
assert.equal(shorten(460), '460');
assert.equal(shorten('never', '<='), 'never');
console.log('format ok');
