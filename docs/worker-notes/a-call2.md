# a-call2 notes

Status: point 1 done, owner path passes with the limits below. Points 2 to 5 and the lead's trace-sentence check are not done: past the step cap. Uncommitted on `a/core`.

## Changed

| File | What |
| --- | --- |
| `systems-metro/game/src/ui/play-host.js` | `settle()`: on a ruled `mark` board where the end of the scroll cuts the reads row in half, scroll back to show it whole, only if the trays still fit above the sheet |

`sw.js` was not rebuilt (build nothing): run the build before the gate.

## Point 1: L04-S05, 390x664, `?seed=1&hook=1`

| Stage | Result |
| --- | --- |
| Title, How to play, map, Cache Line, station, card, Start (real clicks) | nothing stops |
| Step 1 wrong, replay by `Next picture`, then `Next` | right answer in view, Retry on screen |
| Retry, right (real clicks), Next | passes |
| Step 2 wrong | before the fix the reads row showed only its numbers; fixed (still 94) |
| Step 2 retry and right (hook jump after a reload, answers pressed by script), Next | back on the Cache Line (stills 95, 96) |
| Station shows done | yes, in a separate clean run using `__sm.finish()` on both steps |

`?hook=1` keeps progress in memory only, so the reload in the middle of the real run lost step 1. Still 96 therefore shows station 5 as "card seen", not done.

## Not done

1. Point 2: L06-S05 `ring-place-cause` replay, picture against caption.
2. Point 3: L04-S05 turned 390x844 to 844x390 and back, then height only to 390x760.
3. Point 4: L01-S02 all wrong and L01-S01 wrong, rows in view; whether `settle()` shows bottom or top as intended.
4. Lead's addition: L01-S01 with 3 stops on `http://127.0.0.1:24724`, new short-answer sentence, still 110.
5. Point 5: L09-S07 card at 360x640 and 390x844.
6. The `play-host.js` fix was looked at only on L04-S05 step 2 at 390x664. Not at 390x844, 360x640 or 1280x800, and not on other `mark` stations.

## Faults left, worst first

| What | Size | Whose file |
| --- | --- | --- |
| Wording: "You picked 1 too few and 1 too many." when the player picked one wrong card (L04-S05 step 1) | all | `src/play/notes.js` |
| Step 1 Retry gives a much longer case (4 reads, then 10) with no word saying so | all | `content/families/`; `game.js` by design |
| Right ruling with a wrapped reads list: the top row is cut in half (step 1 retry and step 2, still 95) | 390x664 | `src/play/frame.js` `rest()`, or the shell |
| A "Wrong" or "Right" box repeats the sheet's verdict (step 2) | 390x664 | `src/play/` |

## How it was tested

Server `scratchpad/a-call-tools/serve.mjs` on 4315 (game folder, `sw.js` off). Chrome only. Server and browser session closed.

Checks: `node --check play-host.js` passes; `node --test tests/a/*.test.mjs` 60 pass.
