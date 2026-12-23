# Systems Metro — dispatcher progress

Package: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/system-design-metro-game`

## Tasks
- [x] Dispatcher: folder, Game-Anything install, contract commit, four worktrees
- [x] Four leads started (2026-12-23): A `local_612c0924-7d11-4941-aafd-21aa2372f4cf`, B `local_e1da661f-e7ff-40f6-8100-fdf98385eb58`, C `local_83d57ca9-59f7-42a8-bad6-85f7743f0d06`, D `local_03ae9ec1-d95b-4b18-b0e1-4bcfc5fdec96`
- [ ] A0 to A3
- [ ] B1 to B3
- [ ] C1 to C3
- [ ] D1
- [ ] Line 4 slice on `main`; the owner plays it
- [ ] D2 to D5, shared among the leads as engines finish
- [ ] Fact review and originality review for every line
- [ ] One full verification on `main`, one fix round per failure group
- [ ] OWNER GATE 4 on the whole game; one fix round; report

## Phase notes
- 2026-12-23: folder prepared from the package (15 data files). Game-Anything 0.1.1 installed at `7c16186727f937c0a5867d16f800a1b27e39d1a5`; `npx ga doctor`: headless runtime PASS, Playwright Chromium present. Images: 0 of 19.
- 2026-12-23: all four leads reported. Oracles equal the gold keys with 0 differences (lead C: 18 cases; lead D: 41 cases). Contract amendment 2 committed at `6b35a47`.
- 2026-12-23: contract amendment 3 at `44bdab0` (optional `first` on a step, `accepts(c)` for `build` families, generated content committed only by the dispatcher). Load average 24 with four leads and about 20 workers.
- 2026-12-23: for the fact review: lead D's line 1 workers read extracts of some RFCs, so section numbers need checking; K129 holds an interpretation the source does not state.
- 2026-12-23: for the full verification (lead A): Game-Anything has no 'no characters' option, so one check expects idle motion; `ga.json` says no number meters but Build Under Load shows them. Lead D: root `package.json` has no `"type": "module"`, so Node warns on each `solve.js`; left as is, because that file is Game-Anything's install file.
- 2026-12-23: OWNER GATE concept raised by lead A at `9582754` (`systems-metro/design/concept.md` on `lead/a-shell`): 13 of 16 after three rounds, scorer's verdict still `revise` on real decisions. Three owner decisions asked: title, card as a sign that becomes the board, second 'cause it' steps. With the owner.
- 2026-12-23: the `--tile` background finding is raised by a hook on every page; all leads left it. One project-wide ignore to decide after the style gate.
- 2026-12-23: OWNER GATE concept passed. Owner's words: "اعتمد الثلاثة" (title final, card as a sign that becomes the board, cause steps added). Contract amendment 4 at `bcec0c6`; verdict sent to lead A, consequences to leads B, C and D.
- 2026-12-23: lead C checked all 14 `rush-*` families through lead B's `judge`: 176 cases, 0 wrong. Lead B checked lead D's four gold views: pass, 500 seeds per family.
- 2026-12-23: first run of `node systems-metro/tools/build.mjs` on `main`: exit 0, 0 stations, 5 families, 32 rules; output committed at `9307bf3`.
- 2026-12-23: the owner finds 19 images too few and too little used. A second image batch is being decided with the owner; no lead acts on it yet.
- 2026-12-23: the central PreToolUse hook failed closed twice on a shell call (`The value of "timeout" is out of range. It must be an unsigned integer`). This file was edited with the editor tool; the commit of these lines is pending.
- 2026-12-23: owner chose the large second image batch ("الكبيرة 154 صورة"). Prompts written in the package as `visual-assets-prompt-2.md` (154 prompts, names unique, no clash with batch 1). Contract amendment 5 says where they show; a missing batch 2 picture leaves no slot, so it is never a blocker. Images: batch 1 19 of 19, batch 2 0 of 154.
- 2026-12-23: merged `lead/a-shell` `c7441ed` and `lead/b-board` `ca237f8`. Lead B waits for the owner's word to retry a merge that a safety hook refused twice.
- 2026-12-23: merged `lead/d-content` `931d055`, `lead/b-board` `1559a3b` (`mark` template), `lead/c-sim` `05e872d`, `lead/a-shell` `3a2eab3` (joined game with batch 1 pictures; 53 unit checks pass by lead A). Build tool on `main`: exit 0, 31 stations, 32 families, 80 rules, 17 pictures; output committed at `1ed0a12`. Style gate inputs (`mark`, L04-S05) are on `main`.
- 2026-12-23: hook failures: the central PreToolUse hook passes a fractional `timeoutMs` to its child (`central-hook.cjs` line 633, `Math.max(1,deadline-Date.now())`), which Node rejects as not an unsigned integer, so the hook fails closed on some shell calls. Seen by the dispatcher and by leads B and D. Not edited; reported to the owner.
- 2026-12-23: open with the owner: lead B's `place` merge retry; lead D writing the cause-step plan and briefs with the file editor. Lead D counts 27 cause steps.
- 2026-12-23: owner's word "موافق للاتنين": lead B retries its `place` merge once; lead D writes the cause-step plan and briefs with the file editor. Sent to both. Merged `lead/a-shell` `b42c990` (records). For the style gate, lead D is asked to take the answer off the L04-S05 card and add `replay` to `lru-evict`; lead C takes the plus and minus control fix.
- 2026-12-23: merged `lead/b-board` `e49553a` (all seven play templates; the approved `place` retry worked), `lead/d-content` `9bedf49` (line 4 cards fixed, `lru-evict` replay export), `lead/a-shell` `f443b8b` (offline saving; 57 unit checks pass by lead A; not tried on a real phone or live host). Build tool: exit 0, 48 stations, 55 families, 135 rules; output at `7a078c6`.
- 2026-12-23: hook diagnosis corrected: the fractional timeout comes from `claude-runtime.cjs` (`timeLeft`, line 608, with `performance.timeOrigin` at line 1452), not `central-hook.cjs` line 633. Reproduced in Node (`ERR_OUT_OF_RANGE`). Not edited; waits for the owner's confirmation of the corrected file.
- 2026-12-23: lead D will not start the cause steps on an approval relayed by the dispatcher; it waits for the owner's answer in its own session.
- 2026-12-23, 20:01 Cairo: all four leads stopped on the 5-hour usage limit (reset 20:00). Resume message sent to each lead after the reset. Usage to that point (`owf.py usage`): 4 lead sessions, 80 workers, 110.5M lead tokens, 127.0M worker tokens, 92.9% cached re-reads, $120 at API prices (a-shell $28, b-board $23, c-sim $23, d-content $45). Lead average context 233k to 277k.
- 2026-12-23: merged `lead/a-shell` `aceb47f` (how-to-play screen, second-batch picture places, network-complete card) and `lead/d-content` `b1ff2b7` (cards on lines 1 to 3 no longer give answers away). Build tool exit 0 both times: 48 stations, 55 families, 135 rules; output at `e392498`.
- 2026-12-23, hook fix, owner's word "عدّله": `~/.codex/hooks/claude-runtime.cjs` line 608 now returns `Math.min(limit, Math.floor(left))`. Checks: `node --check` pass; `RTK_DISABLED=1 node --test claude-runtime-*.test.cjs` 66 of 66 pass. New SHA-256 `cd66df169ec8ed5a0c3cddac1f55a209e02ccae1521adac072363cb9261152fc`. `core-baseline.json` lists this file and was not updated: that and the approval record in `~/.claude/harness/approvals/` are the owner's.
- 2026-12-23: merged `lead/b-board` `7d2db91` (replay after Run, `mark` first). Build tool exit 0; `main` at `fbf09b4` with amendment 6 (lines 11 and 12 to lead C, `data-ga-action` on every control, `replay` view field required with the export). Open: `lru-evict` `view` lacks its `replay` field, so the L04-S05 replay throws until lead D's next merge.
- 2026-12-23, dispatcher's call: the style gate opens after lead B's layout job (`docs/briefs/b-w14.md`, lead A's five screen findings) is on `main`.
- 2026-12-23: lead D started the 27 cause steps (plan in `docs/plan-d.md` section 8); it no longer waits on the owner. No hook timeout error reported since the fix.
- 2026-12-23: merged `lead/d-content` `ade99f9` (line 5, `replay` view fields on `lru-evict` and `evict-compare`, first cause step on L04-S05), `lead/a-shell` `ee04388` (polished screens, ruling column and sheet, a failed replay still gives the ruling; 61 unit checks pass by lead A), `lead/c-sim` `89f91d3` (control fix, `rulingLines`). Build tool exit 0: 64 stations, 79 families, 192 rules; output at `b52042f`. Style gate now waits only for lead B's layout job.
- 2026-12-23: a worker of lead C ('Add control names to build') waits on a permission prompt in lead C's session; the owner answers it there. Lead C not messaged while it waits; it has not been told of `b52042f`.
- 2026-12-23: merged `lead/c-sim` `bf50692` (control names `run`, `minus`, `plus`, `node:'id'` in `play/build/`; lead C: 536 case screens and 12 plays by name, 0 faults). Build tool exit 0; output at `0c6ec21`. The lead C worker's permission wait ended. Open with lead C: locked controls still listed in `legalActions` after Run. `tests/c/build-page.html` joins the `--tile` finding (one project-wide decision after the style verdict).
- 2026-12-23: merged `lead/d-content` `012e5e2` (line 7; lead D's clean full check on that commit: no failures). Build tool exit 0: 72 stations, 94 families, 219 rules; output at `5b03046`. Line 8 in review fixes (rule K823 wrong, two rules partly beyond their sources, one board fact that gave the answer away).
- 2026-12-23: merged `lead/d-content` `b3950fe` (line 4 complete: cause steps with replays on S04, S05, S06, S08; lead D's clean full check: 58 stations, 83 families, 735 cases, 24,900 seeds, no failures) and `lead/a-shell` `406e5be` (stand-in board and test pages removed, missed targets named in the ruling; 60 unit checks pass by lead A). Build tool exit 0: 72 stations, 97 families, 219 rules; output at `7db2943`. Lead A's play findings passed on: `place` chips over boxes on a phone and the `order` part 2 hint (lead B), `0.9899999` readout on L04-S09 (lead C). Accepted: L04-S08's cause step has one sum that always works.
- 2026-12-23, 22:40 Cairo: merged `lead/b-board` `161cd17` (layout job, control names), `lead/d-content` `25483d7` (line 8, cause steps for lines 2 and 3; clean full check: 67 stations, 102 families, 886 cases, 30,600 seeds, no failures), `lead/c-sim` `8ada628` (lines 11 and 12, locked controls, readout rounding; 608 screens rechecked by script), `lead/a-shell` `459d31e`. Build tool exit 0: 98 stations, 145 families, 313 rules; `main` at `6ca0891` with amendment 7 (three cause steps to lead C; OpenID Connect Core allowed; MDN `Set-Cookie` page replaced by RFC 6265). Lead A told to open the style gate; known open fault: `place` chips over a box on a phone. 16 stations without content: lines 9 and 10 (lead D). Cause steps: 8 of 27 on `main`.
- 2026-12-23: lead D is marked as waiting on the owner in its own session; not messaged. To tell it when it is free: amendment 7, `main` `6ca0891`.
- 2026-12-23: merged `lead/a-shell` `8c8f19f` (more-below cue on the board, slider focus). Build tool exit 0; `main` at `bff2103`. Lead A retakes every gate screen, then sends `OWNER GATE: style`. Leads B and D are marked as waiting on the owner in their own sessions; neither messaged. Lead C builds the three cause steps and re-sources K1130 to RFC 6265.
- 2026-12-23: owner sent `systems-metro-all-173.zip`: 173 PNG, all 19 first-batch names (byte-equal to the committed ones) and all 154 second-batch names, none missing, none unexpected, every size as the prompt file lists (station 512×512, poses 768×768, cards 1200×900, banners 1536×512). 154 originals to `assets/owner/`, 154 WebP (`cwebp -q 84`, no resize needed) to `systems-metro/game/art/`, commit `6c91ace`. Images: batch 1 19 of 19, batch 2 154 of 154. D-1 closed for both batches. Dispatcher viewed 4 of the 154: same style as batch 1. Known drawing faults stay in three first-batch pictures (`line-13`, `line-end`, `rush-hour`, lead A's finding).
- 2026-12-23: merged `lead/b-board` `ca2c579` (`place` right answers never cover a box; empty part 2 note; view check passes on all 145 families by lead B) and `lead/a-shell` `e210688` (style gate screenshots and records). Build tool exit 0: `art/index.json` 171 pictures, `sw.js` 658 files with 140 saved later; `main` at `7bd69bc`.
- 2026-12-23: `OWNER GATE: style` raised by lead A (28 screenshots in `systems-metro/production/evidence/style/`, review revision `17afd55b…c1766`). Six screens sent to the owner. Lead A asked to retake the set with the second-batch pictures. No verdict yet.
- 2026-12-23, style gate passed. Owner's words: "اعتمد الشكل". Seen by the owner: six screens of review revision `17afd55b…c1766`, taken before the second-batch pictures (said so to the owner), plus the playable link. Sent to lead A in those words. Gates left: greybox, feedback.
- 2026-12-23, `--tile` finding settled: the look is approved with the tile-white page colour, so lead A adds one project-wide ignore for that single finding (game page, `tools/share/index.html`, `tests/c/build-page.html`).
- 2026-12-23: merged `lead/c-sim` `a7d1009` (cause steps `L11-S02`, `L11-S03`, `L12-S08`; K1130 cites `draft-ietf-httpbis-rfc6265bis-22`, link to update when it gets an RFC number; new rule K1232 from the AWS Lambda pricing page). Build tool exit 0: 98 stations, 148 families, 314 rules; `main` at `1b718e7`. Cause steps on `main`: 11 of 27. Lead C's browser checks not rerun since lead B's update; asked for.
- 2026-12-23, owner's knowledge only: `line-banner-09` (train cut off at the right edge) and `line-banner-11` (a station ring over the train), with `line-13`, `line-end`, `rush-hour` from batch 1.
- 2026-12-23: merged `lead/a-shell` `1f3066b` (style verdict recorded against revision `17afd55b…1766`; `.impeccable/config.json` ignores rule `cream-palette` for three files; `tests/b/page.html` to be added). No game code, no build run; `main` at `cd47d3d`.
- 2026-12-23: `lead/d-content` `69ef9d1` (cause steps for lines 5 to 8) not merged: its readiness reached me through lead C only. Lead D asked for a direct `MERGE READY`. Lead D reports 18 of its 24 cause steps done on its branch; lead C has none left to take and is free after its browser reruns.
- 2026-12-23: merged `lead/d-content` `20b4d6d` after lead D's direct `MERGE READY` (clean full check: 92 stations, 150 families, 1,278 cases, 45,000 seeds, 340 rules, 0 failures): cause steps for lines 5 to 8, line 9 call steps. Build tool exit 0: 106 stations, 167 families, 341 rules; `main` at `01da60d`. Left without content: line 10's 8 stations.
- 2026-12-23: merged `lead/d-content` `e4ead1c` (line 10 call steps; clean full check: 100 stations, 168 families, 1,429 cases, 50,400 seeds, 370 rules, 0 failures). Build tool exit 0: **114 of 114 stations have content**, 182 families, 370 rules; `main` at `f91f694`. Still to come from lead D: its last cause steps (lines 9 and 10) and the line 4 fixes. Lead B: one phone fault of its own (`quorum-pick-cause`, name cut off).
- 2026-12-23: lead D reports all 24 of its cause steps built on its branch (`81b5aeb`); final merge after the line 4 fixes and one full check. Lead C asked to play the 12 cause steps of lines 2, 3, 5 to 8 on a screen and write `docs/worker-notes/c-cause-play.md`; lines 9 and 10 (8 steps) after lead D's final merge. Lead D marked as waiting on the owner; not messaged.
- 2026-12-23: merged `lead/c-sim` `adc4596` (outcome sentences for `L11-S02`, `L11-S03`, `L12-S08`; not seen on a screen; lead D's new test not yet run on them) and `lead/a-shell` `ddccf84` (second-batch pictures fitted in every place; 36 screens retaken, lead A looked at 29). Build tool exit 0; `main` at `7674227`. Lead D told to merge `main` and send its final content merge. Greybox gate waits for lead B's playability merge and lead A's fix for the ruling covering the `place` right-answer list on a phone.
- 2026-12-23, owner's knowledge only: six pictures draw small inside a mostly empty frame: `station-L13-S01`, `station-L07-S02`, `station-L07-S03`, `station-L09-S01`, `play-journey`, `empty`.
- 2026-12-23, 23:30 Cairo: load average 75. Owner asked whether to lower workers to 3 per lead; no answer yet, so 5 stays.
- 2026-12-23: lead C's play of cause steps, 6 of 12 done (lines 7 and 8): nothing blocks play. For lead D when its session is free (it waits on the owner; not messaged): six of the 19 cause steps on `main` have no replay (`L07-S05`, `L08-S03`, `L08-S06`, `L02-S08`, `L03-S02`, `L03-S03`); board and ruling use different words for one thing in `L07-S05`, `L08-S03`, `L08-S06`; 'Pay records 5' reads as five records and the save count is unclear in `L07-S05`; Retry in `L08-S06` jumps from losing 1 machine to a whole rack and 4 more. For lead B (sent): `L07-S06` replay on a phone. Lead B: replay's last picture now stays until Next; scripted journeys must press `next`.
- 2026-12-23: lead C's play, 10 of 12 done (lines 5 and 6 added): nothing blocks play. Sent to lead A: replay result line shown only to screen readers; `L05-S02` cards half hidden above Run on a phone. Sent to lead B: `L05-S02` replay drawing cut on a phone; `L06-S05` new node not placed on the ring; `L06-S06` ticks and crosses unexplained. Held for lead D (still waiting on the owner): `L06-S06` wrong-answer ruling ends on a line that passes; `L06-S04` says 'S1' where the drawing says 'Shard 1'.
- 2026-12-23: merged `lead/d-content` `81caeb6`, that commit and not the tip (clean full check with the new notes test: 100 stations, 176 families, 1,489 cases, 52,800 seeds, 370 rules, 0 failures): cause steps for lines 9 and 10, line 4 fixes, outcome sentences in all 24. Build tool exit 0: 114 stations, 190 families, 370 rules; **27 of 27 cause steps on `main`**, at `6a1eb3f`. Points held for lead D are in `docs/worker-notes/dispatcher-for-d.md` (11). Still to come from lead D: the small merge (RFC source fixes `e6b0093`, `cdn-path` board line, the 11 points). To tell lead C when its session is free (it waits on the owner): play the 8 cause steps of lines 9 and 10.
- 2026-12-23: merged `lead/c-sim` `d97e97c`: `docs/worker-notes/c-cause-play.md` (12 cause steps played, nothing blocks play; lead D 17 confusing and 10 small, lead B 9 and 10, lead A 2 and 3), browser reruns after lead B's update (664 screens for lines 11 and 12, 536 build board screens, by script), K1123 cites RFC 9846. Build tool exit 0; `main` at `17e7798`. Not checked by anyone: real taps and drags, reduced motion in those 12 steps, Safari and Firefox. Lead B's view check covers 176 of 190 families (the 14 `build` families are under lead C's build check). A worker of lead C waits on a permission prompt in lead C's session; owner told.
- 2026-12-23: merged `lead/a-shell` `e84b49b` (phone fixes for the greybox gate: `place` right answers without scrolling, 'more below' line on 14 of 15 steps that opened with a control hidden, map hint follows progress, Back no longer skips the network-complete card; lead A: all 114 station cards and first challenges opened at both sizes, no console errors, not repeated since the last small edits). Build tool exit 0; `main` at `6d5f8b6`. Passed to lead B: `frame.js` `sized` observer scroll, `.sm-play-tray` cut card on `L02-S07`, `labelSpot` in `src/board/layout.js` (phones: label on an arrow head on 27 cards, a label dropped on 69; desktop 10 and 19; before the final check), `place` rule to move from lead A's `ui.css` into the template. Greybox gate waits only for lead B's playability merge (four jobs).
- 2026-12-23: merged `lead/c-sim` `7074493`: all cause steps of lines 2, 3 and 5 to 12 played on a screen, nothing blocks play; findings for lines 9 and 10 (lead D 7 confusing and 21 small, lead B 0 and 9, lead A 0 and 6); wording fixes in `L11-S03`, `L12-S08`, `warm-or-cold`, K1107, K1118, K1227, K1232. Build tool exit 0; `main` at `50359a6`. `DONE: C` waits for two looks on a phone: the four reworded rules and the `L12-S08` label (now), and lead D's six new replay drawings (after its small merge). Lead D's small merge `fcf7e85`: full check had 1 failure of 176, the `lb-layer` answer checker hit its 180 s limit under load about 48 (passes alone in 0.2 s); rerun in progress, not sleep as said before. Lead B: board and swiping jobs merged into its branch; touch only simulated, so the greybox gate asks the owner to drag a card on a real phone. Not checked by anyone: real taps and drags, Safari, Firefox.
- 2026-12-23: merged `lead/d-content` `fcf7e85`, that commit and not the tip (second clean full check: 100 stations, 176 families, 1,489 cases, 52,800 seeds, 370 rules, 0 failures; the first run had the `lb-layer` timeout): RFC source fixes, `cdn-path` board line, the held points except point 3, lead C's 27 points for lines 2, 3 and 5 to 8. Build tool exit 0; `main` at `9a8d86c`. Counted on `main`: 27 of 27 cause-step families export `replay`. Left for lead D: lines 9 and 10 findings, point 3 after lead B's merge, then `DONE: D`. Lead C told to start look 2 (six new replay drawings on a phone). Greybox gate note: pages answer only on `127.0.0.1`; lead A's gate text gives the owner one command to serve the game folder on the local network, started by the owner.
- 2026-12-23, owner decisions: leads at effort high ("كمّل على high"); downloads approved ("نزّل"); launch without changing the workflow skill ("شغّل من غيره").

## Leads

| Lead | Worktree | Branch | Progress file |
|---|---|---|---|
| A, Shell | `.worktrees/a-shell` | `lead/a-shell` | `docs/progress-a.md` |
| B, Board | `.worktrees/b-board` | `lead/b-board` | `docs/progress-b.md` |
| C, Simulator | `.worktrees/c-sim` | `lead/c-sim` | `docs/progress-c.md` |
| D, Content | `.worktrees/d-content` | `lead/d-content` | `docs/progress-d.md` |

## Merges

| Date | Branch | Commit | Note |
|---|---|---|---|
| 2026-12-23 | `lead/b-board` | `3043ccf` | Board plan and template views (documents) |
| 2026-12-23 | `lead/a-shell` | `778d9cb` | Clarify files, Game-Anything scaffold, skeleton, colour tokens |
| 2026-12-23 | `lead/b-board` | `1fa9a6a` | Plan review applied, template views version 2 (documents) |
| 2026-12-23 | `lead/c-sim` | `5aac6e4` | C1: base model engine, oracle, `rush-hour` family; engine equals oracle on 9 gold cases and 200 seeds |
| 2026-12-23 | `lead/d-content` | `fe68c65` | Gold rules K1 to K12, four gold families with `solve.js` and views, oracles, check tool (41 cases, 800 seeds, 0 failures by lead D) |
| 2026-12-23 | `lead/b-board` | `4e27006` | B1: diagram board and 17 pieces; 21 checks pass by lead B; not yet seen on full screens |
| 2026-12-23 | `lead/c-sim` | `1ce6cd2` | `build` template on a test page, extension oracle, model work to date |
| 2026-12-23 | `lead/b-board` | `a700dc4` | Play core, `answer.js` (the one `judge`), `tests/b/check-view.mjs`; lead B's unit checks pass |
| 2026-12-23 | `lead/d-content` | `ad95044` | Plan, briefs, check tool changes |
| 2026-12-23 | `lead/a-shell` | `504885a` | Concept approved and recorded, sample cleanup, shell work to date, `tools/build.mjs` |

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- Team shape differs from the workflow's one lead per product: four leads, one per area, as `main-prompt.md` section 2 and `data/contract.md` say. Amendments: `docs/contract-amendments.md`.
- The dispatcher session runs on Fable 5.2 at effort high; leads are started on Opus 5.6.

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | CLOSED 2026-12-23: 19 of 19 owner images arrived | `assets/owner/` (19 PNG), `systems-metro/game/art/` (17 WebP 1200x900), commit `de34700` | - |

## Prompt findings
- Lead A: `data/knowledge-rules.json` rule kinds `procedure`, `formula`, `model` are not in the Game-Anything schema (`skill`, `fact`); the model source `url` is relative. Built with `skill` and `design/model.md`.
- Leads A, B, C, D: contract section 4 gives one answer per template while gold keys hold several facts, and `build` has many right answers. Settled in amendment 2.
- Lead A: `generate(seed)` could not be told the step's tag. Settled in amendment 2.
- Lead D: K1 to K4 don't say what a write-through read does on a miss; no gold case has one.
- Lead C: K7 has `boundary: "exact"`, which holds only when parts fail independently; K11 leaves out the cache lookup time on a miss. Gold text kept during the run; cards and rulings state the condition. Fix in the package after the run.
- Package: the image table in `visual-assets-prompt.md` has columns File and Shape, not File and Size, so `owf.py assets-scan` and `assets-convert` can't read it. Images were checked by hand (names and ratios all match) and converted with `cwebp`.

## Next
- Wait for lead notes. Merge on `MERGE READY`. Forward owner gate verdicts to lead A.
- When `systems-metro/tools/build.mjs` reaches `main`: run it after each merge that changes `/content/` and commit `game/content/` and `game/sw.js`.
- After the first hour: `owf.py usage` on the build folder, numbers to the owner.
