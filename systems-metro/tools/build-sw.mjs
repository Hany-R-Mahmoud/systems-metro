// Writes game/sw.js: the precache list, the pictures saved later (path and hash of bytes) and a version hash of everything.
// node systems-metro/tools/build-sw.mjs [--root <game dir>] [--out <file>]
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const TEMPLATE = fileURLToPath(new URL('./sw.template.js', import.meta.url));
// Save line artwork and landing-only screenshots when opened/shown, not on game install.
// Keep every station, family, solver, rule and game UI asset in the mandatory cache.
const LATER = /^(?:art\/(station-|line-banner-|line-end-\d\d\.)|previews\/(?:sign|build|result)\.webp$)/;
// These shipped files are not read by the browser game (or its landing page).
const NON_RUNTIME = ['fonts/inter.woff2', 'assets/manifest.json', 'src/package.json'];

// Sorted paths under root. Left out: dot files, `_` names (but `_` folders under content/families stay), sw.js, the output,
// share.jpg (only link previews fetch it).
export function listFiles(root, out = join(root, 'sw.js')) {
  const skip = new Set([resolve(root, 'sw.js'), resolve(out), resolve(root, 'share.jpg'),
    ...NON_RUNTIME.map((path) => resolve(root, path))]);
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(join(root, dir))) {
      const path = dir ? `${dir}/${name}` : name;
      const full = resolve(root, path);
      const isDir = statSync(full).isDirectory();
      if (name.startsWith('.') || skip.has(full)) continue;
      if (name.startsWith('_') && !(isDir && `${dir}/`.startsWith('content/families/'))) continue;
      if (isDir) walk(path);
      else files.push(path);
    }
  };
  walk('');
  return files.sort();
}

export function buildSw({ root, out = join(root, 'sw.js') }) {
  const template = readFileSync(TEMPLATE, 'utf8');
  const files = [];
  const later = {};
  // The template is hashed too: changed worker logic must get a new cache.
  const hash = createHash('sha256').update(template);
  for (const file of listFiles(root, out)) {
    const bytes = readFileSync(join(root, file));
    hash.update(`\0${file}\0${bytes.length}\0`).update(bytes);
    if (LATER.test(file)) later[file] = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    else files.push(file);
  }
  const version = hash.digest('hex').slice(0, 16);
  writeFileSync(out, template
    .replace("'__VERSION__'", () => `'${version}'`)
    .replace('__FILES__', () => JSON.stringify(files, null, 1))
    .replace('__LATER__', () => JSON.stringify(later, null, 1)));
  return { files, later, version };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { root: { type: 'string' }, out: { type: 'string' } } });
  const root = resolve(values.root ?? fileURLToPath(new URL('../game', import.meta.url)));
  const { files, later, version } = buildSw({ root, out: values.out && resolve(values.out) });
  console.log(`sw.js: ${files.length} files, ${Object.keys(later).length} saved later, version ${version}`);
}
