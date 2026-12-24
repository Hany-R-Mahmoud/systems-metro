# a-final notes

Owner path: pass. Points 2 to 6 not done (step cap). Uncommitted on `a/core`.

## Answers

| Point | Answer |
| --- | --- |
| 1 | Pass. 390x844, empty save, real clicks, no hook, no reload: all four rulings, station 5 done (stills 97 to 101). All four had the reads row whole and the button on screen |
| 1, wrong rulings only | 360x640 (102, 103) and 1280x800 (104, 105) pass after the change below |
| Coordinator's added look | Pass. Newest build on 24724: "You missed 1 and picked 1 that does not belong.", once, fits (still 119) |
| 2 to 6 | Not done |

## Change

`systems-metro/game/src/ui/play-host.js`, `settle()`: the reads row is shown whole when the trays then run at most 2px under the sheet. Before, at 360x640 step 2 wrong, 1px over left a 7px sliver of the row.

- Looked at on 360x640 only; the 390x844 path ran before the change (its rows were already whole, so this branch did not run there).
- The build served on 24724 does not have this change: rebuild to include it.

## Blocked action

Auto mode blocked one command that began `git checkout -- src/ui/play-host.js` (meant to undo my own failed padding attempt). I removed my own lines with Edit instead. `git diff` shows only the one-line change.

## Faults seen, not fixed

| What | Size | Whose file |
| --- | --- | --- |
| Step 1 Retry, right ruling: a reads row that wraps to two rows is cut by the board's top | 360x640 | `game/src/ui/play-host.js` or `game/src/play/frame.js` |
| Step 1 Retry gives a much longer case (4 reads, then up to 10) with no word saying so | all | `content/families/lru-evict` |
| Worktree source still says "You picked 1 too few and 1 too many."; the 24724 build has the new sentence | all | `game/src/play/notes.js` (merge state) |

## Not done

1. Point 2: L01-S06 wrong at 390x844 and 360x640.
2. Point 3: L01-S01 with 3 stops, the short-route sentence.
3. Point 4: L04-S05 turned to 844x390 and back, then height only to 390x760. This one can stop a player, so do it first.
4. Point 5: L09-S07 card, More pages.
5. Point 6: L06-S05 `ring-place-cause` replay against its caption.

## Tools

Scripts in the session scratchpad, `a-final/`: `lib.mjs` (helpers), `p1.mjs <w> <h> <first still> [full]`, `p119.mjs`. Server on 4315 stopped, browser session closed. Chrome only.

Checks: `node --check play-host.js` passes; `node --test tests/a/*.test.mjs` 60 pass.
