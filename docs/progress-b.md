# Systems Metro, lead B (Board) progress

## Tasks
- [x] Plan, view language and red-team
- [x] B1: board and the 17 pieces
- [x] B2 first half: play core, `order`, `mark`, `docs/template-views.md`; first MERGE READY
- [x] B2 second half: `trace`, `place`, `connect`
- [x] B3: `sort`, `dial`, keyboard and phone passes for all seven
- [x] Amendment 4: replay, cause entries, card into board (views version 3 written)
- [ ] Last MERGE READY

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
| w33 phone check: pick, target and focus in view; `mark` points | 1 | 1 (by the lead: a step opens on its question; one sign for what is below) |
| w34 board leftovers, label search | 1 | 0 |
| w35 `dial`, icons, `place` rules | 1 | 0 |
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
- w32 to w35 are merged; no worker is running. `main` `524e02e` is in. Full rerun on this code, then MERGE READY.
- `prefetch-window-cause`: with `room` put back in a scratch copy the picture check gave 10 faults, 0 after the smaller letters (`is-close` in `replay.css`). Lead D can add `room` after the merge.
- Doubled notes: 146 of 149 call steps answered wrong in the real game, none says the same thing twice (`hash-match`, `secret-reach` and `csrf-lands` not covered: the script found no wrong answer for them). For the next MERGE READY: lead A deletes lines 126 to 132 of `styles/ui.css` and `.sm-place .sm-play-tray, ` in line 125 (now in `place/place.css`); lead D adds `"total": { "limit": "$.limit" }` to `weight-share-cause` and `"total": { "limit": "$.budget" }` to `least-conn-cause`, beside `dials`.
- Lead A's sweep at 360x640: L09-S09's cut zone names are fixed (three lines on a node); L03-S03 step 2 fits at 390x844 (the drawing gives back height down to 120 px) and still scrolls 342 px at 360x640, with the shade. L05-S09 and L13-S04 are lead C's `build` template: its Run ends 16 and 26 px below the board area at 360x640.
- Full rerun without asking once w33 is merged: one check file and one browser at a time, start each only under a one-minute load of 20; a page-load timeout is rerun alone once. Then MERGE READY.
- The label search for L02-S06 takes 7 to 15 ms now; the 211 ms did not come back.
- b072da9 is merged into `main` (1ccde89). After-gate list from the dispatcher, in order: `total` as its own MERGE READY (lead D waits), phone check and its fixes, small points, `place` rules, doubled notes once lead D's call-step notes are on `main`. Then full rerun only when the dispatcher says so, MERGE READY and DONE: B. Until then single check files only.
- w18 to w31 are merged; no worker is running. MERGE READY sent for the greybox gate on 24 December: all 21 check files, the view check, lead C's build check, and a keyboard run of the replay in the real game pass.
- Known: Escape does nothing in a replay (closed by "Back to the answer", "Next" or "Skip"); a browser without `:has()` cuts up to 150 px of a replay played again at 360x640.
- After the gate: `replay-shell.check.mjs` at 1280x800 too (it takes the desktop side panel for a bottom sheet; measured by a scratch script for now).
- Lead C's play of the cause steps (`docs/worker-notes/c-cause-play.md`, 9 confusing, 10 small for us). Confusing: L05-S02 and L07-S06 overlap are fixed; L06-S05 in w24 (`links` in frames), w22 (arrangement) and lead D (first frame); L06-S06 in lead D (words for marks); L08-S03 in w22; L07-S06 heading and 12 slots, L02-S04 heading and end not on screen, L07-S06 outcome line in w24 (`docs/briefs/b-w24.md`). The small ones follow after the gate.
- w21 (`docs/briefs/b-w21.md`): the last frame of a replay waits for `Next`. Points 12, 13 and the ring of 14 from lead C went to w20. w22 (`docs/briefs/b-w22.md`): the board keeps its arrangement, point 15 and rings; its item 1 and the overlapping links of L08-S03 hold up the gate, the rest does not.
- All work is merged on `lead/b-board` and sent as the last MERGE READY. When the dispatcher has merged it: tick the last task, send `DONE: B`, and take content lines from the dispatcher.
- Lead A's four points (`docs/worker-notes/a-full.md`): the scroll after the ruling is in w24 (before the gate); the cut card of L02-S07 step 1 is in w23 (before the gate); labels on cards are w25 (`docs/briefs/b-w25.md`), starts when w26 is merged, does not hold the gate, needed before the final check; after the gate: move the `place` rules after the ruling from lead A's `ui.css` (the `.sm-place` lines under "the spent pieces") into `place/place.css`, then tell lead A to delete the copy.
- The replay's action names and rules: section 8 of `docs/template-views.md`. For lead A from w29: with the ruling up at 358x620 the second showing has 291 px; the shell could cut the sheet to its title while `.sm-play.is-replay` is inside `.sm-ui-play.is-ruled`. `play-host.js` `reach()` can leave the shade on from a cold load.
- For lead D after our merge: `prefetch-window-cause` first frame `room: limit`; `page-next-cause` `view.replay.out: "Not on page 2"`; `ring-place-cause` a first frame with `token`, `links`, `drop`, `badges` (see section 8 of `docs/template-views.md`).
- After the gate, in `mark` (L07-S05): a view field `total`, the most marks in all trays together; each tray's counter then reads "0 of 2 in all", and at the limit every tray is full. Needs `mark/index.js`, `check-view.mjs`, `docs/template-views.md`. Lead D then replaces the two `max` of `offset-resume-cause` by `"total": "$.limits.saves"`.
- After the gate: the label search in `board/layout.js` takes 211 ms for the diagram of L02-S06 at 1000x420 (next slowest 25 ms, median 0.4 ms); bring it under 50 ms.
- Two check runs of merged workers (w27 `replay`, w25 `connect`) hung from about midnight with no load and were stopped by process id at 03:12 on 24 December. Cause not found; the same files pass on every other run.
- Right after the gate merge and before the final check, from lead A's `docs/worker-notes/a-looks.md` (played on `main`, without our unmerged work):
  1. L09-S04 step 1, 360x640: the chips and the box being filled are never on screen together.
  2. L09-S04 step 2, 360x640: focus starts on a slider below the visible board; focus must scroll its control into view.
  3. L06-S06 step 2 "Coordinator" cut and L09-S03 step 2 swipe on a card: fixed by w18 and w23 on our branch, look again after the merge.
  4. L10-S07 step 2: some signals start below the fold.
  5. The phone check must catch 1 and 2: also at 360x640, for each source and its target, both in view (or the target scrolled into view by the pick), and after every focus move the focused control inside the visible board, clear of Run and the sheet.
- After the gate, seen by w31: at 360x640 in L08-S03 a badge touches the top border of the node below it (Dam t2 over Mill t2). Lead A's Tab order point on the ruling is the shell's.
- `answer.js` stays unchanged on our side until lead D's merge (amendment 8: one short note on a wrong call step, in a new `play/notes.js`). After it is on `main`: the line that stays after a replay and that note must not say the same thing twice. Only call steps with a replay can show both: `lru-evict`, `evict-compare`.
- After the gate: the 10 small points of lines 2 to 8 and the 9 of lines 9 and 10 in `docs/worker-notes/c-cause-play.md` (lead B's tables).
- Full rerun only with a load average under 20 (`uptime`): lead D's check timed out once under load.
- Known limits: in `order`, a placed tile is removed by keyboard with Backspace only; at 358x620 the ruling leaves a slice of the board (lead A's `styles/ui.css`).
- Lead C took the fix for the stepper that covers a name on the build board.
