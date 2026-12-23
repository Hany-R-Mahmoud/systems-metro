// The one build command: list the pictures, copy the content, then write the service worker. Stops at the first failure.
// node systems-metro/tools/build.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

for (const tool of ['build-art.mjs', 'build-content.mjs', 'build-sw.mjs']) {
  const { status } = spawnSync(process.execPath, [fileURLToPath(new URL(tool, import.meta.url))], { stdio: 'inherit' });
  if (status !== 0) {
    console.error(`build: ${tool} failed`);
    process.exit(status ?? 1);
  }
}
