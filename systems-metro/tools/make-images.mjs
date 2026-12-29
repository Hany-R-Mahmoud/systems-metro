// Cuts the app icons from the conductor mascot sprite and the share image from assets/owner/social.png. Run by hand when they change.
// Needs `ffmpeg`, macOS `sips` and `agent-browser`.   node systems-metro/tools/make-images.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const path = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'ignore', 'inherit'], timeout: 60000 });
const report = (file) => console.log(`${file.slice(path('../').length)}: ${statSync(file).size} bytes`);

// Center cell of the 3x3 conductor-directions sprite (360x360 at 360,360), tightly cropped to 200x276 with 3px margin.
// Maskable keeps the full mascot inside the 80% safe circle on solid #F7F5EF.
const mascot = path('../game/mascots/conductor-directions.webp');
mkdirSync(path('../game/icons/'), { recursive: true });
for (const [name, size, height] of [
  ['icon-192', 192, 160],
  ['icon-512', 512, 420],
  ['icon-maskable-512', 512, 344],
  ['apple-touch-icon', 180, 150],
]) {
  const out = path(`../game/icons/${name}.png`);
  run('ffmpeg', [
    '-y', '-v', 'error',
    '-f', 'lavfi', '-i', `color=c=#F7F5EF:s=${size}x${size}:d=1`,
    '-i', mascot,
    '-filter_complex', `[1:v]crop=200:276:438:390,scale=-1:${height}:flags=lanczos[m];[0:v][m]overlay=(W-w)/2:(H-h)/2:format=auto,format=rgb24`,
    '-frames:v', '1', out,
  ]);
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
