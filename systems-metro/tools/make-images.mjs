// Cuts the app icons and the share image from the owner's files in assets/owner/. Run by hand when they change.
// Needs macOS `sips` and `agent-browser`.   node systems-metro/tools/make-images.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const path = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'ignore', 'inherit'], timeout: 60000 });
const report = (file) => console.log(`${file.slice(path('../').length)}: ${statSync(file).size} bytes`);

// The subject of icon.png already sits inside the maskable safe circle (radius 40 percent), so it needs no padding.
mkdirSync(path('../game/icons/'), { recursive: true });
for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['icon-maskable-512', 512], ['apple-touch-icon', 180]]) {
  const out = path(`../game/icons/${name}.png`);
  run('sips', ['-z', `${size}`, `${size}`, path('../../assets/owner/icon.png'), '--out', out]);
  report(out);
}

const tmp = mkdtempSync(join(tmpdir(), 'sm-share-'));
const shot = join(tmp, 'share.png');
const browser = (...args) => run('agent-browser', ['--session', 'a-art', ...args]);
try {
  browser('--allow-file-access', 'open', new URL('./share/index.html', import.meta.url).href);
  browser('set', 'viewport', '1200', '630');
  browser('wait', '--fn', 'document.fonts.check("600 128px \'Atkinson Hyperlegible Next\'") && document.images[0].complete');
  browser('screenshot', shot);
  run('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '90', shot, '--out', path('../game/share.jpg')]);
  report(path('../game/share.jpg'));
} finally {
  browser('close');
  rmSync(tmp, { recursive: true, force: true });
}
