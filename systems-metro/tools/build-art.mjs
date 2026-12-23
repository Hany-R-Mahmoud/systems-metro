// Writes game/art/index.json: the sorted picture names, so the game asks only for pictures that exist.
// node systems-metro/tools/build-art.mjs
import { readdirSync, writeFileSync } from 'node:fs';

const art = new URL('../game/art/', import.meta.url);
const names = readdirSync(art)
  .filter((file) => file.endsWith('.webp') && !file.startsWith('.'))
  .map((file) => file.slice(0, -'.webp'.length))
  .sort();
writeFileSync(new URL('index.json', art), `${JSON.stringify(names)}\n`);
console.log(`art/index.json: ${names.length} pictures`);
