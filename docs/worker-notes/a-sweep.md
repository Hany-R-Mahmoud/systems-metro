# a-sweep notes

Result: **fail** (360x640 card points; the address can freeze in a long sitting). 1280x800 and 390x844 pass points 1 to 4.

Build: `http://127.0.0.1:24724/game/index.html?seed=1`, served from `.worktrees/a-shell`. No product file changed.
Script: `sweep.mjs <session> <w> <h> [runs]` in `/private/tmp/claude-502/s/987697445908/scratchpad/a-sweep/` (rows: `cards-<w>.json`, `runs-<w>.json`).

## Counts

| 1. Cards | 1280x800 | 390x844 | 360x640 |
| --- | --- | --- | --- |
| Opened / card / picture / diagram drawn | 114 | 114 | 114 |
| Cards with More | 1 | 85 | 114 |
| Cards with points cut (after More) | 0 | 0 | **114** |
| Start on screen | 114 | 114 | 114 |
| Cards with text wider than its box | 0 | 0 | **1** |
| Sideways scroll | 0 | 0 | 0 |

| 2. Start | 1280x800 | 390x844 | 360x640 |
| --- | --- | --- | --- |
| First challenge drawn | 114 | 114 | 114 |
| Run on screen | 114 | 114 | **112** |
| Stations with a control hidden / "more below" shown | 0 / 0 | 11 / 11 | 80 / 80 |
| Text wider than box, sideways, errors | 0 | 0 | 0 |

| 3. Run, one per line | 1280x800 | 390x844 | 360x640 |
| --- | --- | --- | --- |
| Ruled, with Retry on screen | 13 of 13 | 13 of 13 | 13 of 13 |
| Had a replay, skipped, "See it again", ruling back whole | 11 of 11 | 11 of 11 | 11 of 11 |

4. Console errors 0, page errors 0, 4xx/5xx requests 0, at all three sizes (about 700 requests each).

Step 3 used the first step with a `replay` in `solve.js` where the line has one (L02 to L12, later steps opened by address). L01 and L13 have none, so step 1 was used.
Every simplest answer was wrong, so only Retry was seen, not Next.

## Faults

| Station | Size | What | Whose file |
| --- | --- | --- | --- |
| all 114 | 360x640 | the point list is squeezed to about 30 to 59px (L05-S09, L01-S01): the first point is cut through a line, also after More. It scrolls (`overflow-y: auto`) but nothing shows that. `.sm-card-diagram { min-height: 168px }` takes the room | shell A (`styles/card.css` 151, 235; `src/card/card.js` `fit`) |
| any, after about 25 stations by Next in one sitting | all (seen at 1280x800) | Map changes the screen but the address stays on the old station, and stays frozen on the next tap; the next browser Back is swallowed; a reload would open the old station. Cause: Chrome keeps 50 history entries, `writeHash` calls `history.go(delta)` past the start, no `popstate` comes, `going` stays true | shell A (`src/main.js` 81 to 126) |
| L05-S09, L13-S04 | 360x640 | Run is below the fold when the build step opens (not sticky here); "more below" shows and shades it | template B (`src/play/build/`) |
| L09-S09 | 360x640 | card diagram cuts box names to "Zone 1: app and..." | board B (`src/board/`) |

Reproduce the address fault: `node history.mjs <session> 60` (20 cards: fine; 60: stuck). It pushes entries by address, the same as card and Start do.

## Not done

At the end `a-shell-core` held uncommitted edits to `src/card/card.js`, `styles/card.css` and `production/evidence/greybox/19-card-360.png` that this brief did not make. The card edits page whole points for short phones, which is the first fault above. They were not measured.
The phone board flags in `a-full.md` (labels and arrow heads, missing link labels) were not measured again.
