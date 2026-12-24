# a-rest2 notes

Point 1 done. Points 2 and 3 **not run**: the load stayed above 20 (22, 26, 28, 34 from 11:14 to 11:18, three 100 s waits). No game code changed.

## Point 1: turned phone, before Run

One station per template, `?hook=1&seed=7`, at 844x390 and 740x360. Same result at both sizes. Method: `scrollIntoView`, undoing any scroll of a box a finger cannot scroll, then `elementFromPoint` at the middle. No real taps or swipes. No console errors.

| Template | Station | Cards | Targets | Run | Playable | Stills (844, 740) | Whose file |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `mark` | L01-S06 | no (all 3) | none | yes | **no** | 170, 176 | lead B |
| `order` | L01-S02 | no (all 7) | none | no | **no** (Undo also no after a card is pressed) | 171, 177 | lead B |
| `sort` | L01-S04 | no (all 6) | yes (4, card held) | yes | **no** | 172, 178 | lead B |
| `trace` | L01-S01 | none | nodes yes | no | **no** | 173, 179 | lead B |
| `place` | L04-S01 | no (all 4) | yes (3, card held) | no | **no** | 174, 180 | lead B |
| `connect` | L03-S04 step 2 | none | nodes yes | no | **no** | 175, 181 | lead B |
| `dial` | L02-S03 | none | controls yes | yes | yes | none | - |
| `build` | L03-S09 | none | controls yes | yes | yes | none | - |

`place` at 844x390 fails too, not only at 740x360. Lead B's files: `game/src/play/play.css` (the template is `height: 100%; overflow: hidden`, and scrolls only up to 700 px wide, line 70) and `play/place/place.css` line 39. The exact cause per template was not traced.

## Points 2 and 3

| Point | Answer | Whose file |
| --- | --- | --- |
| 2, every row of both "Lead A" tables | Not run | lead A |
| 3, L09-S05 step 3 wrong at 390x844 | Not run | lead A |

## To do

Scratch folder: `/private/tmp/claude-502/s/987697445908/scratchpad/a-rest2/`.

1. Serve: `python3 -m http.server 4315 --bind 127.0.0.1 --directory <worktree>/systems-metro/game`.
2. Point 2: `node p2.mjs L05-S02,L06-S04,L06-S05,L06-S06,L02-S04:2,L02-S08:2,L03-S02,L03-S03,L07-S05,L07-S06,L08-S03,L08-S06,L09-S02,L09-S03,L09-S04,L09-S05:3,L09-S07:2,L10-S03:3,L10-S05 182`. Syntax-checked, never run. It prints board overflow and cue before Run, then the ask, the ruling text box, replay frame gaps and the ruling text; check each verdict says Wrong.
3. `node sheet.mjs <name> 1500 6 <first still> <last still>` makes one contact sheet of stills.
4. Point 3: no script yet. Stills from 182 (or after point 2's).

## Check

`node --test tests/a/*.test.mjs`: see the report. No JavaScript in the repository changed, so no `node --check`.

## Shared cause, read by the lead (not tried in a browser)

`game/src/play/play.css`: `.sm-play` is `height: 100%; overflow: hidden`, and only `@media (max-width: 700px)` (line 70) lets it grow so that the shell's board scrolls (`height: auto; min-height: 100%; overflow: visible`, with a least height for the work area). A phone turned on its side is wider than 700 px and about 360 px high, so the parts below the first screen are cut and nothing scrolls. One change there should serve all six: let that block also apply to `(max-height: 500px)`, and keep the `min-width: 701px` blocks of `place`, `mark`, `order`, `sort` and `dial` from working against it at that height. `replay.css` line 80 has the same limit: look at a replay on a turned phone too, nobody has.

