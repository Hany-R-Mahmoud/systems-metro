# a-tidy notes

## Done
- `ga.json`: kept keys untouched. New values for `genre`, `art`, `ux`, `life`, `notext`, `onboarding`, `firstlook`. Removed `minutes`, `anim`, `perf`, `env`, `baselines`, `playtest`, `templateStyle`, and `style` (same sample pack as `templateStyle`). `world` and `runCard` were not there.
- `design/levels.json`: three beats (`first-try`, `retry`, `build`), no `turnPressure`, no `sessionMinutes`.
- `env-card.md`: says no agent environment is claimed.
- `game/assets/manifest.json`: no `assets` rows; the font and its licence are a `reuse` row (`game/fonts/` is outside `game/assets/`, both hashes checked); the grey icons are a `provenance` row.
- Deleted `agents/` and `design/wire-map-v1.md`.

## Checks
- `ga spec-check --lint`: passes in this worktree.
- `ga assets check`: fails in this worktree, only because `game/assets/style-flat-vector/` (10 files) is still here. a-core deletes it (plan section 3). On a scratch copy without that folder it passes.
- `rg` for sample words: nothing left in my files. Hits remain in `game/`: `scene.js`, `scene.css`, `shell.js`, `shell.css`, `rules.js`, `style-pack/tokens.css`, `i18n/zh-CN.json`, `i18n/en.json`. a-core deletes or rewrites all of these.
- Both checks must be run again after the merge with a-core and a-pwa.
- My first baseline run of the two checks ran in `.worktrees/a-shell` (the shell's start folder). Both only read.

## For the lead
1. `workflow` and `template` still say `logic-puzzle` (not in the brief's lists; `workflow` opts into the production gate). `engine`, `pipeline`, `viewport` also unchanged. Decide before `ga verify`.
2. `life`: the schema has no "no cast, no motion" value. `cast: "scene"` makes the life suite look for idle motion, and the game has none planned.
3. `ux.numericMeters: false` follows the brief. Build Under Load shows readouts that change as parts are added; if the ux suite counts those as meters, revisit.
4. `levels.json` beat ids must equal what `window.__GA__.phase()` returns (a-core's adapter).
5. `firstlook` words come from `world/title.js` fallbacks, `map.hint` and the line 1 name. Recheck against a-core's `en.json`; `onboarding.firstAction` is `open:map`.
6. `game/icons/` is not in this worktree yet (a-pwa). The `provenance` row names the folder and `tools/make-icons.py`.
