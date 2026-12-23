// node tests/b/shot.mjs <folder> [template] [family] [case]: one screenshot per size.
import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { openDev, SIZES } from './mount.mjs';

const [folder, t = 'dummy', f = 'dummy', c] = process.argv.slice(2);
if (!folder) throw new Error('usage: node shot.mjs <folder> [template] [family] [case]');
await mkdir(folder, { recursive: true });
for (const [size, { width, height }] of Object.entries(SIZES)) {
  const dev = await openDev({ t, f, c, size });
  const path = join(folder, `${t}-${width}x${height}.png`);
  await dev.page.screenshot({ path });
  console.log(path, dev.errors.join('; '));
  await dev.close();
}
