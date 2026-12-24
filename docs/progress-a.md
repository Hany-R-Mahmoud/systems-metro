# Systems Metro, lead A (Shell) progress

## Tasks
- [x] A0 clarify files, frozen, spec-check lint
- [x] A0 early scaffold (`ga init --adopt`), skeleton, colour tokens
- [x] A0 plan, red-team
- [x] OWNER GATE concept
- [x] OWNER GATE style
- [x] OWNER GATE greybox
- [x] A1 metro map, station states, line complete
- [x] A2 station card, station flow, rulings, retry
- [x] A3 save, transfer code, manifest, service worker, update notice, Credits
- [ ] OWNER GATE feedback: deferred by the owner to a later testing cycle, 2026-12-24 (not answered)

## Phase notes
- 2026-12-23: read the brief, spec, contract and amendment 1.
- 2026-12-23: clarify files written and frozen; `npx ga spec-check systems-metro --lint` passes. Scaffold adopted (`logic-puzzle`, `flat-vector`), skeleton and `game/styles/tokens.css` committed at 4742429.
- 2026-12-23: plan in `docs/plan-a.md`; wave 1 started (red-team, concept, save, build, map).
- 2026-12-23: contract amendment 2 merged; wave 1 briefs corrected. Red-team done (23 findings, applied in the plan). Concept written; scorer running. Save and SM1 transfer merged, 14 of 14 unit checks pass.
- 2026-12-23: wave 2 started: a-card, a-screens. Next free slot: a-pwa.
- 2026-12-23: concept scored 10 of 16 (round 1), revised, second scoring running. Merged: content build tool, loader, case picker, metro map and line view. 36 of 36 unit checks pass. The lead looked at the map's screenshots at 1280×800 and 390×844.
- 2026-12-23: merged title, card, ruling, line complete, progress, Credits, manifest, service worker and update notice as modules. 44 of 44 unit checks pass. The lead looked at the card, ruling, title, line-complete, progress and Credits screenshots. Not joined into a game yet: that is a-core.
- 2026-12-23: concept, round 3: 13 of 16. The total passes; the rubric's extra rule (criterion 3, real decisions, must be 2) doesn't: it is 1. Three rounds are the limit, so it goes to the owner as it is. The lead then fixed two details the scorer named: a single read of A is accepted, and a wrong sentence about journeys is gone.
- 2026-12-23: OWNER GATE concept passed. The owner's words, in this session, answering "Do you approve the concept, with the title Systems Metro and the extra make-it-happen steps?": "Approve all". The dispatcher asked the same three decisions and forwarded "اعتمد الثلاثة". `ga checkpoint` has no concept kind, so it is recorded in `requirements.json` (R23, R24) and `design/concept.md`.

## Rounds
- a-save 1, a-redteam 1, a-concept 3, a-score 3, a-build 1, a-map 1, a-card 1, a-screens 1, a-pwa 1, a-tidy 1.

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- 2026-12-23: the central hook failed closed once ("timeout" out of range, received 2333.179931640625). Retried once, passed. A bug for the owner: a timeout value isn't rounded to a whole number.

## Needs from the dispatcher
None open. Items 1 to 3 are in contract amendment 3, items 4 to 6 in amendment 4.

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 (closed 2026-12-23) | 19 owner images missing | All 19 arrived in `main` 9307bf3 | Done |
| D-1, batch 2 (closed 2026-12-23) | 154 images of amendment 5 | All 154 arrived in `main` 7bd69bc; 171 pictures in `art/index.json` | Done |
| D-1, batch 3 | Pictures for the six stations of amendment 12 | No `station-L01-S10`, `L02-S10`, `L08-S10`, `L10-S09`, `L11-S10`, `L12-S09` in `assets/owner/` | Six pictures from the owner |

## Prompt findings
5. D3 and U4 end every line with Build Under Load; C3 and `data/curriculum.json` do so on 7 of 13 lines. Settled by the owner, amendment 12.
1. `data/knowledge-rules.json` uses rule kinds `procedure`, `formula` and `model`; the Game-Anything schema allows only `skill` and `fact`. `design/knowledge.json` uses `skill`.
2. The model source has a relative `url`; the schema wants `https` or `file`. `requirements.json` points at `design/model.md`, a copy of contract section 6.
3. Contract section 4 says a template returns one list or map; the gold keys hold several fields (for example `lru-evict`: hits, misses, evicted, leastToMostRecent). An amendment is asked for: `target(c)` and `judge(c, answer)` in `solve.js`.
4. `generate(seed)` can't be told which `tag` a step asks for. Same amendment: an optional second argument.

## Next
- 2026-12-24, feedback gate, first answer, forwarded by the dispatcher. To "Did dragging a card with your finger on a phone work?" the owner's exact word: "اشتغلت" (a button answer). Phone model not given. Still open: opinion in the owner's words, the four grades, title wording, pictures, the five tool limits. No verdict yet, so no fix round.
- 2026-12-24, the feedback gate is DEFERRED by the owner to a later testing cycle, not answered. The owner's words, forwarded by the dispatcher: "إحنا عايزين نخلّص البناء نفسه دلوقتي ونشوف اللعبة ناقصها إيه من ناحية البناء. الtesting بعد كده هيدخل cycle تانية، فأنا عايز أفصل ده عن ده". No grades, no retest, no fix round until that cycle; the questions are not asked again.
- 2026-12-24, title wording, the owner's words: "ضيف الكلمة". The title says "A metro map of how software systems work."
- 2026-12-24, build-completion round, one attempt each: L01-S09 label "IP?"; L01-S08 tray edge; failed rows in sight after Run (`settle()` in `src/ui/play-host.js`); `setting` on a build part (`docs/plan-c.md`, `docs/template-views.md`); five or more dials in two columns after Run; `tests/a/card-points.mjs`. `tests/a/failed-build.mjs`; wrong dials' rules first (`rulesFor` in `src/play/answer.js`). On `5eda51f`: `tests/a` 63 of 63, `tests/b` 22 of 22, phone sweep 416 and 64 with 0 faults, journeys 11 of 11. What stays: `REPORT.md`.
- 2026-12-24, state: a-turned (ruling on a turned phone, all journeys) and a-rules (rule check on `main` 73ee29e) are merged, both pass. `restart`, `feel`, `readability`, `launch` pass here; five more limits accepted by the dispatcher, still open to the owner (`docs/verify-limits.md`). a-big is merged (large monitors pass). a-long is done: a failed build's four reasons, a wrong dial's right number and the replay's last button fixed on phones; journeys 11 of 11 before the button's one-line fix. Second `MERGE READY` sent; next is the freeze. When the dispatcher says frozen: `docs/briefs/a-final-run.md`.
- 2026-12-24, step 8 on `frozen-1` (digest 136f9aad…), results in `../a-shell-core/systems-metro/qa/`: `blind` PASS, `firstlook` FAIL (2 of 5 answers, word match), `review` FAIL (R3 only; 16 built, 7 not assessed), `art-review` FAIL (mean 1.9 of 5). All four reviewers are agents. Findings sent to the dispatcher; no game file changes before their go.
- Fix round proposed, eight groups: phone ruling height, phone `sort` tray and "More below", tall empty `mark` tray on a phone, `trace` tap on an unlinked box, labels of three parallel arrows, uneven card text size, L01-S01's cache rule behind "More", K10's sentence on L13-S01. For the owner: R3 (six lines don't end with Build Under Load), the title's word "systems", the pictures.
- 2026-12-24, fix round (dispatcher's go): all six of lead A's faults changed: phone ruling (Retry beside the verdict, no picture), `sort` tray and "More below", `mark` tray, `trace` message, card text size, parallel arrows (12 cards). Notes: `docs/worker-notes/a-fix-boards.md`, `a-fix-arrows.md`. The look at the rulings was stopped on the dispatcher's word: one look on `frozen-2` replaces it.
- 2026-12-24, stations after the curriculum's last one: `content/lines/<Lxx>/added.json`, read by `build-content.mjs` and `tests/d/check.mjs`. The map's layout holds 120 (test); saves from before load.
- Known, left: at 360x640 many cards show two points, not three. Measured on 114 cards: 75 under three; a diagram floor of 152 px instead of 168 (`card.css`) leaves 23, 136 px leaves 5; not tried for legibility.
- Known, left: at 390x844, 13 of 114 cards show two points before "More". Of the 59 reordered cards 11: L02-S03, L06-S02, L07-S04, L08-S05, L08-S08, L09-S08, L11-S04, L11-S05, L11-S06, L12-S04, L13-S01; unchanged cards 2: L07-S07, L11-S07. Script, on content of `main` 0826c4f.
- Scripts on the fix round (tree 9abca15): `tests/b` 15 of 16 files pass, `tests/a` 63 of 63, journeys 11 of 11. `labels` fails on one card: L01-S09 on a phone, the label "address?" lies over a box, label or line since the card's text changed; the arrow code of `frozen-1` gives the same on today's content. Known, left. Phone sweep before the merge: 416 looks upright, 64 turned, 0 faults.
- Step 8 is not run again (owner: finish the build first). The four reviews stand as results for `frozen-1`.
- Known, not a fault: in 33 of 3800 dealt `mark` cases (8 families) "nothing" is the right answer and Run is ready at once, so an untouched Run is right. A player must be able to answer "nothing".
- Known, left: in 15 of 35 task families with several dials (10 `cause` steps, 5 long lists) and in `L10-S07` right, some numbers start below the board's visible part on a small or turned phone after Run; a swipe reaches them (`docs/worker-notes/a-long.md`).
- Amendment 11 (lead D): K3, K4 and K7 become simplified, K9 to K12 name what they leave out, K1107 leaves `crack-cost`. `design/knowledge.json` says the same for K3, K4, K7 and K11.
- Feedback gate, first step for the owner: drag one card with a finger on a phone. Then the rest of the path.
- Greybox gate passed 2026-12-24. Owner's words, forwarded by the dispatcher: "اعتمد اللعب". Recorded in `systems-metro/production/checkpoints.json` against revision 971ac25037d07207cdc20af77d7898f61495f41eaf9fc3046e159941b3528ebd (`main` 1990df2). Where they hesitated: not answered. Whether the finger drag worked: asked again by the dispatcher, the owner's words: "ما جرّبتش" (I did not try it). Which phone or screen size: not answered. Not checked by anyone: a drag with a real finger (only simulated touch). Review server stopped; `lead/a-shell` is open for changes again.
- a-looks2 is merged: no replay mark contradicts its caption or ruling in the 12 steps; at 360x640 the ruling text box is 210 px (was 46), 390x844 unchanged. For lead B (worst): at 360x640 the drawing of all 12 replays is cut or out of view under the facts; L08-S03 at 390 has new badges over the old vectors. For lead D: L04-S06 last note never says the ask was missed, L03-S03 "not sure to get request 1", three small ones. Mine, small, later: L09-S05 step 3 at 390 (two long outcome lines don't fit 124 px); on short phones Retry comes after the text in Tab order but stands above it.
- a-tab is merged: Tab order of the ruling follows what is drawn at 360x640, 390x844 and 1280x800; turning the phone keeps focus and scroll. Lead B's rule (sheet shrinks to its title during a repeated replay) is in `ui.css`, letter for letter; tried with the class set by script, to repeat with the real replay in a-grey. Retry and Next are hidden while it is shrunk.
- a-grey, a-grey2, a-grey3, a-sweep, a-sweep2, a-call, a-call2 and a-final are merged. Owner path (L04-S05, empty save, real clicks, 390x844): pass; both wrong rulings also pass at 360x640 and 1280x800. The wording of `main` 9f9e3be was seen at 390x844 (still 119). a-final3 is merged: a turned phone (844x390) had Retry below the screen, now the ruling sits beside the board; a cut reads list at 360x640 is fixed; L01-S06 and the short `trace` pass (stills 106 to 116). a-markers and a-rest are merged: labels for `ga verify` (seen in a browser, nothing moved), limits in `docs/verify-limits.md`, ruling beside the board on a turned phone, focus, L09-S07 card and L06-S05 replay pass (stills 140 to 165). a-rest2 is merged: on a turned phone (844x390, 740x360) six of eight templates can't be played before Run (`mark`, `order`, `sort`, `trace`, `place`, `connect`), one shared cause in lead B's `play.css`, see `docs/worker-notes/a-rest2.md`. Lead B fixes it (cards, Undo and Run in a column on the right). a-rest3 is merged: nothing to fix, seven small layout rows stay as they are (reason in its notes). a-journeys and a-place are merged: `node tests/journeys/run.mjs` passes five journeys at both sizes, `sideways` is `known` until lead B's second merge (then `SIDEWAYS_KNOWN = false`); my `place` rules are out of `ui.css`, ruling same as before (stills 210 to 217). When lead B's merge is on `main`: recheck the ruling on a turned phone at 844x390, 740x360, 667x375 and 932x430. Feedback gate opens after: every lead's last merge, `place` rules out of `ui.css`, build, `ga verify` suite by suite and one fix round, journeys, then `review`, `art-review`, `blind`.
- Then: the dispatcher merges and rebuilds, merge `main` here, `npx ga checkpoint systems-metro greybox` in the background (log `.logs/gate-greybox.log`), a `Waiting on owner:` line here, the gate note. While the gate is open: the small points (a-looks, c-cause-play, a-tab), a right ruling at 360x640 that cuts a two-row reads list at the top (L04-S05 step 1 after Retry), and the move of the `place` rules from `ui.css` to lead B.
- Lead B's merge changed the replay: buttons `step`, `skip`, `next`, `replay`, `back`; nothing moves by itself. No scripted journeys exist in this branch; `ga-adapter.js` submits without a replay.
- a-looks is done (`docs/worker-notes/a-looks.md`): nothing blocks play, every verdict and claim in the seven stations is true. Lead B: L09-S04 step 1 at 360x640 (chips and target never together), step 2 (focus on a slider out of view). Lead D: four small.
- Greybox gate text: ask which phone they hold, or its screen size. Lead B makes the replay drawing fully visible at 360x640 and 360x800 before its merge (dispatcher's decision); if that needs a change in my shell styles, the dispatcher sends it.
- Greybox gate text: ask the owner to play the path on a real phone and drag at least one card (lead B's swipe change, 6 px within 0.18 s, was only simulated). `ga serve` and `ga checkpoint` answer on this Mac only, so the phone needs a second server for `systems-metro/game` alone on the local network: the owner starts it with one command from the gate note. Plain http on a phone means no install, no offline.
- After the gate: 6 small points for lead A in `docs/worker-notes/c-cause-play.md`, heading for lines 9 and 10.
- a-full is merged: 114 of 114 cards and first challenges opened at both sizes; 13 line pages, map, line and network complete checked from real saves. Fixed: `place` right answers in view on a phone, a "more below" cue above Run, map hint follows progress, Back no longer skips the network card, four phone cards with cut points. The sweep was not rerun after the last card and play-host edits; a-grey does it.
- For lead B from a-full: `src/play/frame.js` near line 221 (`sized`) scrolls the board after the ruling (L02-S04, L02-S08, L03-S02, L03-S03, L04-S08); `.sm-play-tray` on L02-S07 step 1 cuts a card with no cue; `ui.css` now lays out `place` after the ruling on phones, with `!important` against its inline sizes. `src/board/layout.js` `labelSpot`: at 390, 27 cards have a label on an arrow head and 69 drop at least one label (desktop 10 and 19).
- a-pics2 is merged: every place of amendment 5 seen with the real pictures at both sizes; card, list, how-to, empty and ruling pictures are bigger where there is room; a build card shows one picture, not two; the resting conductor stands beside Install. The `place` fault is gone (L04-S01, phone, wrong answer). 36 new stills, all looked at.
- For the owner, only if they want them redrawn (small drawing in a big empty frame): `station-L13-S01`, `station-L07-S02`, `station-L07-S03`, `station-L09-S01`, `play-journey`, `empty`.
- Owner images arrived (main 9307bf3), D-1 closed; a-art is merged: icons, share image, `art/index.json` written by the build. A second image batch may come as a contract amendment; pictures are found by file name.
- For the owner: `line-13.png` has a drawing defect at the upper left of the ring (one track missing, ragged stubs, broken outline). It needs a new picture; the game uses it as it is until then.
- At publish time `og:image` needs the full address.
- `game/content/` and `game/sw.js` are tracked now and only the dispatcher commits them: put them back before every commit here.
- a-core and a-core2 are merged: 53 of 53 unit checks. Amendment 4 is in the shell; the replay path has not run in a browser yet.
- a-pics and a-offline are merged (ea62807): 59 of 59 unit checks. Places for batch 2, how to play, network-complete card, final replay order, offline pictures. Offline play of a station and the one-tap update were checked in the browser; a real phone and a deployed host were not.
- a-polish is merged (111cc69, 61 of 61 unit checks): line sign on the play screen, ruling column and sheet, a failed replay still reaches the ruling, how-to rings, action ids. 16 stills are new and looked at; `play`, `ruling-*` and `rush-play` are old.
- Template layout is lead B's alone (b-w14); the worker's trial overrides were taken out of `styles/ui.css`.
- Style gate passed 2026-12-23. Owner's words, forwarded by the dispatcher: "اعتمد الشكل". Recorded in `systems-metro/production/checkpoints.json` against revision 17afd55bf6586f60eb205fd9317aeee2013b6eb4029980878a3f525b0f8c1766 (stills from before picture batch 2). The new stills are evidence only; they don't reopen it. Review server stopped; playable copy still on http://127.0.0.1:24724/game/index.html (pid 34770).
- The page colour finding (`cream-palette`) is off for four files only, in `.impeccable/config.json`, on the owner's approval of the look.
- Font: the body text stays the device's own font; only the sign font (weight 600) is shipped. Nothing is downloaded.
- After the gate, from `docs/worker-notes/a-gate.md`: phone build ruling covers the lower targets, arrow labels vanish when the board shrinks, build rulings are too long and repeat their source (A groups rules by source; C or D shortens), L13-S01 names parts differently on card and board (C), "A trip" breaks in two (B), "Not met" wraps and "at most 900 cost" (C).
- a-clean is merged: stub and dev pages gone, build rulings name each failed target (`rulingLines`), the phone ruling shows when there is more text. Stations 1, 2 and the failing ruling of 9 were played.
- a-line4 is merged: the L04-S05 replay (alone, Step, Skip, reduced motion, Back in the middle) and its second step work, stations 1 to 6 were played, no console errors.
- Line 4 was played by hand to its line-complete card (a-clean, a-line4, a-line4b): all nine stations, reload, a level 1 case on a reopened station, 1, 5 and 9 on desktop, no console errors.
- a-cause is merged: the second steps of L04-S04, S05, S06 and S08 were played wrong and right on a phone and right on desktop; no console errors. The board shows when there is more under the ruling (L04-S08). Best for the gate: L04-S04.
- From a-cause, for lead B: strip places stay blank after the player adds reads (S05, S06; template-views section 9), the S06 replay box is cut off, the S04 replay hides the chosen lifetime. For lead D: `judge` of a cause step can return `notes` (short sentences saying what this answer caused); the shell shows them above the rules. "Trips" never says to where (S04); "reads" and "Uses" for one thing (S06); five facts on S08.
- For lead B: "Database" breaks mid-word on a phone; for lead C: "Select a part..." stays after the ruling on L04-S09 and uptime isn't rounded.
- For lead B: in `place` on a phone the right-answer chips overlap nodes; in `order`, Run moves to part 2 without a hint that part 1 is short. For lead C: uptime reads 0.9899999.
- Small, later: `conductor-point` has no place yet (how to play opened from the menu); `mark` buttons carry no `data-ga-action` (lead B), so `__GA__` can't play those stations; a fresh save now passes through how to play, so journeys need that step.
- Then the style gate: `mark` and L04-S05 are on `main` (1ed0a12). Brief `docs/briefs/a-gate.md`: a worker takes the stills, the lead looks at them, small fixes, then `ga checkpoint systems-metro style`.
- For lead D through the dispatcher: the L04-S05 card says "A read counts as a use" and "Follow every read", which gives away the case. The approved concept (section 4) leaves that to the board and the ruling. No family exports `replay` yet.
- Tell the dispatcher that `node systems-metro/tools/build.mjs` can join its merge steps.
- At the style gate ask the owner about downloading the regular weight of Atkinson Hyperlegible Next (OFL); only weight 600 is on disk.
