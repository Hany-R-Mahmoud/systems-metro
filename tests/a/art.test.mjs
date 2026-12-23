import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const game = new URL('../../systems-metro/game/', import.meta.url);
const read = (file) => readFileSync(new URL(file, game));
// Width and height sit at bytes 16 and 20 of a PNG.
const size = (file) => `${read(file).readUInt32BE(16)}x${read(file).readUInt32BE(20)}`;

test('art/index.json lists exactly the pictures in art/', () => {
  const names = readdirSync(new URL('art/', game))
    .filter((file) => file.endsWith('.webp'))
    .map((file) => file.slice(0, -5))
    .sort();
  assert.ok(names.length > 0);
  assert.deepEqual(JSON.parse(read('art/index.json')), names);
});

test('icon PNG sizes match the manifest, and the apple touch icon is 180', () => {
  const { icons } = JSON.parse(read('manifest.webmanifest'));
  for (const { src, sizes } of icons) assert.equal(size(src), sizes, src);
  assert.equal(size('icons/apple-touch-icon.png'), '180x180');
});
