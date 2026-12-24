# Systems Metro, lead B (Board) progress

## Tasks
- [x] Plan, view language and red-team
- [x] B1: board and the 17 pieces
- [x] B2 first half: play core, `order`, `mark`, `docs/template-views.md`; first MERGE READY
- [x] B2 second half: `trace`, `place`, `connect`
- [x] B3: `sort`, `dial`, keyboard and phone passes for all seven
- [x] Amendment 4: replay, cause entries, card into board (views version 3 written)
- [x] Last MERGE READY

## Phase notes
- 2026-12-23: read COMMON, brief, spec, contract, amendments and gold data. No tests or typechecker are installed (`typescript` and `jsdom` absent), so the typecheck is `node --check` and unit checks use `node --test`, with Playwright for the mount checks.

- 2026-12-23: `docs/plan-b.md` and `docs/template-views.md` version 1 committed. Wave 1 running: w1 pieces, w2 board, w3 play core, and the red-team.

- 2026-12-23: red-team, 25 findings, applied in plan and views version 2 (`1fa9a6a`). `judge` merged with 41 gold cases (`9022375`); it also matches `rush-hour` on 9 of 9 cases. Board merged: layout and board checks pass, screenshots skipped by default. A zone frame got a negative size in a 0 or 1 px box; fixed in `6832989`.

- 2026-12-23, 20:00: the usage limit stopped w11 half way; its files were kept, read and found sound, and it was resumed with the same scope. Lead D's `lru-evict` replay export matches the key and section 8 on 2,012 cases, for an empty, a right and a wrong answer.
- 2026-12-23: w12 to w16 merged. All 17 files `tests/b/*.check.mjs` pass on the merged branch, and all 94 content families pass `check-view`. The templates were looked at inside lead A's shell at 390x844 and 358x620 (w16). Not checked: Safari, Firefox, a real touch device, a screen reader.

## Rounds

| Step | Worker rounds | Review rounds |
|---|---|---|
| w1 pieces | 1 | 0 |
| w2 board | 1 | 0 |
| w3 play core | 1 | 0 |
| w4 order | 1 | 0 |
| w5 mark | 1 | 0 |
| w6 trace | 1 | 0 |
| w8 connect | 1 | 0 |
| w9 sort | 1 | 0 |
| w10 dial | 1 | 0 |
| w7 place | 1 | 0 |
| w11 replay | 1 | 0 |
| w12 cause steps | 1 | 0 |
| w14 lead A's findings | 1 | 0 |
| w15 phone pass | 1 | 0 |
| w16 real shell, keyboard, motion, live region | 2 | 0 |
| w13 board changes | 1 | 0 |
| w17 line 4 findings and cause steps | 1 | 0 |
| w18 lead C's board points | 2 | 0 |
| w22 board keeps its arrangement, names and rings | 1 | 0 |
| w27 the player steps the replay and can see it again | 1 | 0 |
| w29 last replay points: same arrangement, `back`, room under the ruling, desktop fit | 1 | 0 |
| w30 the whole replay picture on small phones, checked in the real shell | 1 | 0 |
| w31 badges never cover a text or an arrow head | 1 | 0 |
| w32 `total` in `mark` | 1 | 0 |
| w33 phone check: pick, target and focus in view; `mark` points | 1 | 2 (by the lead: a step opens on its question, one sign for what is below; `order` tray 5 px short, `families` check) |
| w34 board leftovers, label search | 1 | 0 |
| w35 `dial`, icons, `place` rules | 1 | 0 |
| w36 phone check at four turned sizes (stopped at the step cap; no game code) | 1 | 0 |
| w37 turned phone layout | 1 | 1 (by the lead: the shade in `trace` and `connect`, the band in a scrolling tray, whole words in a ruled `order`) |
| w38 turned phone replay, faults of the check | 1 | 3 (by the lead: replay drawing 230 px high, ruled `place` from 900 px wide; pieces taken out in one low row; names whole and desktop fit) |
| w26 links never share a line, badges inside, links can be dropped | 1 | 0 |
| w28 the ring stays through the ruling, one "more below" sign | 1 | 0 |
| w20 lead C's template points | 1 | 0 |
| w24 `links` in frames, replay headings, chosen room, the end stays readable | 1 | 0 |
| w25 every link label on the cards, clear of arrow heads | 1 | 0 |
| w23 swiping on cards scrolls, picking does not move the screen | 1 | 0 |
| w21 the last picture of a replay stays | 1 | 0 |
| w19 rest of line 4's cause steps | 1 | 0 |

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- Lead and workers at effort high (owner, 2026-12-23).

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | 19 owner images missing (no board or template file uses one) | `assets/` absent | The owner generates them |

## Prompt findings
1. Contract section 4 gives bare answer shapes (a list, a map); the gold keys are objects with several facts, and `lru-evict` keeps repeats and order. Built to the keys: `view.expect` maps `solve` output to the template's answer, and `judge` in `play/answer.js` compares. Lead A should call `judge` instead of comparing `answer` with `solve(c)` directly.
2. `availability` keys hold up to 18 decimals, which no player can set. The dial asks for 4 places and the key is rounded half up.
3. Unit checks: settled by contract amendment 2, `/tests/b/`.

## Next
- State, 24 December: B1 to B3 and the turned phone fix are done and merged with `main` `018e9cf`; second MERGE READY and DONE: B sent. `SIDEWAYS_KNOWN` in `tests/journeys/run.mjs` is `false` and the sideways journey passes. No worker is running. Next: only content lines from the dispatcher.
- Turned phone: "phone" in every rule of `play/` is `(max-width: 700px), (max-height: 500px)`. With cards, tray, Undo and Run stand in a column on the right until the ruling. Check: `node tests/b/phone.check.mjs --sizes=turned`.
- Known: `L04-S01` at 360x640, the row of pieces covers the first empty place until the player scrolls (the sign shows). A replay played again under the ruling at 740x360: some pictures need a scroll to the buttons. At 844x390 the "Taken out" row then starts partly below the board's foot: a swipe or the wheel brings all of it into sight; the line and shade at the foot show it, the "More below" label does not.
- Replay: when nothing is asked beside a leaver (`is-crowd`), the leavers stand in one low row under one caption, at every size.
- Lead C's `tests/c/build-page.html` starts the adapter without `game`; since `22376d3` the adapter then throws in `legalActions`. The check passes with a hidden, filled `.sm-ui-view` on the page (done in a scratch copy only).
- Lead A: on a phone the shell's shade (`.sm-ui-play-more`) is hidden while the card tray sticks above Run; the sign is then `.sm-play-run.has-below`.
- Known limits: L03-S03 step 2 scrolls at 360x640, with the sign; Escape does nothing in a replay; a browser without `:has()` cuts up to 150 px of a replay played again at 360x640; in `order` a placed tile is removed by keyboard with Backspace only.
- Not checked: the templates with the larger text from 1600x900 up, a real phone, Safari, Firefox, a screen reader; doubled notes in `hash-match`, `secret-reach` and `csrf-lands`; `replay-shell.check.mjs` has no 1280x800 run (it takes the side panel for a bottom sheet; measured once by a scratch script).
- `connect` L03-S04 step 2 at 360x640: all three clients are in sight (the third ends at 527, the hint starts at 536).
- Two check runs of merged workers hung on 24 December and were stopped by process id; cause not found, the same files pass on every other run.
- The replay's action names and rules: section 8 of `docs/template-views.md`.
