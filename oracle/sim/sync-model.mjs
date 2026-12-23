// Copies the engine into the families folder; --check only compares.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const source = new URL('../../systems-metro/game/src/sim/model.js', import.meta.url);
const copy = new URL('../../content/families/_model/model.js', import.meta.url);
const bytes = readFileSync(source);

if (process.argv.includes('--check')) {
  if (!existsSync(copy) || !bytes.equals(readFileSync(copy))) {
    console.error('content/families/_model/model.js differs; run node oracle/sim/sync-model.mjs');
    process.exit(1);
  }
  console.log('model copy matches');
} else {
  mkdirSync(new URL('.', copy), { recursive: true });
  writeFileSync(copy, bytes);
  console.log('model copied');
}
