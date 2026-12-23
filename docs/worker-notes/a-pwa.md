# a-pwa

## Done
- `tools/build-sw.mjs`, `tools/sw.template.js`, `tools/build.mjs`, `tools/make-icons.py`, `game/manifest.webmanifest`, `game/icons/` (3 grey PNGs), `game/src/ui/update.js`, `game/styles/update.css`, `tests/a/sw.test.mjs`.
- `node --test tests/a/sw.test.mjs`: 5 pass, 0 fail. `node --check` clean.
- Browser, 608-file sample on port 4314: no bar on first install; page and a file with a query answered with the server stopped; changed build shows the bar with v1 still up; one tap reloaded both tabs to v2 and removed the old cache. Screenshots at 1280x800 and 390x844 looked right.

## For the lead (a-core)
1. `index.html`: link `manifest.webmanifest` and `styles/update.css` (after `tokens.css`); add `<link rel="apple-touch-icon" href="icons/icon-192.png">` and `<meta name="theme-color" content="#14213D">`; the safe-area inset needs `viewport-fit=cover`.
2. `main.js`: `registerUpdates({ t, mount, onOffline })`. `mount` is an element the screens don't re-render (default `document.body`).
3. `en.json`: add `update.line` = "A new version is ready." (`update.ready` is in Appendix B).

## Choices made where the brief was silent
- `onOffline` runs once, when the first install has finished (the game then works offline).
- `?hook=1` pages don't register the worker, so test runs never leave a cache behind.
- The walk skips every dot file (covers `.gitkeep` and `.DS_Store`).
- The template's own bytes are part of the version, so changed worker logic gets a new cache.
- A page request for a listed file (a licence text, say) gets that file; any other page request gets `index.html`.
- Cache names carry the scope path, so two copies on one origin don't delete each other's caches.

## Open
- `build.mjs` was not run end to end: `build-content.mjs` is another worker's file and is not in this worktree.
- `game/sw.js` was not generated in the repo (lead runs the build after the merge).
- A `_dev*` page opened after the game has registered the worker shows `index.html` (unlisted page request). Unregister the worker or use another port.
- The update bar is fixed at the bottom and covers what is under it until tapped. Check it against the play screen's buttons after the merge.
- Not checked: a real phone, install to home screen, the deployed host.
