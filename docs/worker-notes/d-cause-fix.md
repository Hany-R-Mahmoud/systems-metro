# d-cause-fix notes

Fixes the D points and the `judge` notes from `a-cause.md`. Not committed.

## Done
- All 16 `*-cause` families: `judge` returns `notes` (1 or 2 lines, longest seen on written cases 58 characters). A malformed answer returns none. `correct` is unchanged.
- Readable but disallowed answers also get a note: too many saves (`offset-resume`), D on a node or key (`ring-place`), S3 not above S2 (`shard-place`), no message or a disallowed one (`vector-order`).
- `ttl-fresh-cause`: "trips to the origin" in the ask (cases and generator) and the facts. The replay notes already said it. The badge on the Origin node still reads "trips N".
- `evict-compare-cause`: "uses" (the L04-S06 card's word) in the ask and tray label.
- `evict-compare-cause` replay: three closing frames. LRU cache after its drop; LFU cache before the new key; LFU cache after its drop. The middle one is there so the shelf does not show LRU's dropped key arriving as a new one. Longest list is now 14 frames, the limit.
- `tests/d/check.mjs`: note check for `-cause` families, on the `accepts` entries and the tempting answer.

## Not checked
- Nothing was looked at on a screen.
- `systems-metro/game/content/` was not rebuilt.

## Scripts
`.logs/d-cause-fix-compare.mjs` (verdicts against HEAD, sample notes), `.logs/d-cause-fix-frames.mjs` (replay frame rules).

## For others
- `tests/b/check-view.mjs` takes a relative path from the current folder, not from its own worktree. Pass an absolute path.
