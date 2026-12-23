# a-offline

## Done
- `sw.js` has two lists: install (`FILES`) and later (`LATER`: path to 12-char SHA-256 of the bytes). Later pictures live in `systems-metro:<scope>|later`, which survives updates; activate drops entries that are not listed with that hash.
- A line page posts `{type:'line', id}` once per visit (`saveLine` in `update.js`); the worker saves that line 4 at a time. A shown later picture is saved too. Offline and not saved: empty 204, so the image fires `error` and the console stays clean.
- `ui/offline.js`: offline first-open screen, and "Install" in the menu on `beforeinstallprompt`.
- `en.json`: added `app.offline`, `nav.install`, `play.step`, `play.skip`. `update.css`: the offline picture.

## Words (item 5)
- Every Appendix B string already matched `en.json`. `docs/leads/a-shell.md` names no button.
- Only difference: `design/concept.md` names "Step" and "Skip" (replay buttons). Both keys were missing; added. No code uses them in this branch yet.

## Checks
- `node --test tests/a/sw.test.mjs`: 9 pass, 0 fail. `node --check` clean on the changed JS.
- Browser, port 4316, no `?hook=1`, content from `d-content-L04`:
  - install cache 163 files; opening `#/L04` saved its 3 stand-in pictures;
  - server stopped, reload, L04-S01 played to the ruling and Retry;
  - rebuild: update bar showed, one tap updated, progress stayed, old cache removed, the changed picture's old entry dropped;
  - offline: saved banner loaded, unsaved station picture gave `error`, console empty;
  - offline first-open screen at 390x844 and 1280x800; Install in the menu with a synthetic `beforeinstallprompt`, gone after one use.
- For the play check, `src/play/place/` was copied from `b/w7` and deleted afterwards. Trial files are removed; `git status` shows nothing under `game/content`, `game/sw.js`, `game/art`.

## For the lead
- Offline only: a play template that is not in the build shows "This board couldn't be opened." instead of the stub, because `optional()` in `ui/dom.js` cannot ask for a 404 without a network. It goes away once lead B's templates are merged.
- "Install" is in the top-bar menu, so not on the title screen (it has no menu). `offline.js` adds the button to `#sm-ui-menu`; `topbar.js` is unchanged.
- `main.js` edits: one import, the offline branch in the load `catch`, `offerInstall(...)` after `mountTopbar`, `saveLine` in the `line` screen. `en.json` and `main.js` may need a merge with a-pics.
- Station, banner and end-card pictures must stay named `art/station-L<nn>-S<nn>`, `art/line-banner-<nn>`, `art/line-end-<nn>`; anything else is saved at install.

## Not checked
- A real phone, a real install, the deployed host.
- Wiring of batch 2 pictures on screens (a-pics), so "no slot" was checked only on the offline screen and by the image `error` event.
