# Lead C (Simulator) progress

## Tasks
- [x] Oracle: `oracle/sim/model.py` equals the rush-hour and availability keys
- [x] C1: model engine in `systems-metro/game/src/sim/`
- [x] C2: `build` template in `systems-metro/game/src/play/build/`
- [x] C3: model extensions, line 13 scenarios, last station of lines 3, 4, 5, 6, 7 and 9
- [ ] Merged into `main` by the dispatcher

## Phase notes
- 2026-12-23: started; spec, contract and amendment 1 read.
- 2026-12-23: oracle equals the gold keys (9 of 9, 9 of 9). Engine equals the oracle on the 9 gold cases and 200 seeds. Red-team: 21 findings, applied or accepted (`docs/plan-c.md`).
- 2026-12-23: 13 extension kinds: engine equals the oracle on 100 to 200 random scenarios per kind, `solve` and `report`, 0 differences. Hand-worked cases: 26, 0 differences.
- 2026-12-23: `build` template first version (own SVG diagram) merged; seen by its worker at 390x844, 358x620, 1000x600 and 1280x800.
- 2026-12-23: 14 families and 14 stations written, 0 problems in the family, seed, station and judge-handover checks. Content review: 2 high, 10 medium, 14 low (`docs/worker-notes/c-review.md`); originality clean as far as checked.
- 2026-12-23: content review applied (chat model corrected: idle workers; base meters show loads). Level 1 cases for all 14 families: budget equals the cheapest passing cost. All checks in `tests/c/` and `oracle/sim/` pass (`.logs/c-checks.log`). `build` template on lead B's board: 134 case screens at 358x620, 390x844 and 1280x800, 0 faults (worker run, before the chat change).

## Rounds
- c-oracle 1, c-redteam 1, c-engine 2 (second: amendment 2 shapes), c-oracle-ext 1, c-engine-ext 1, c-build 1, c-fam-1 to 4: 1 each, c-review 1, c-fix 1, c-level 1, c-board 1

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- Workers: `owf-worker`, sonnet, effort high (owner decision D8). Checks: own unit checks only.

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| - | None. D-1 (rush-hour image) closed: `systems-metro/game/art/rush-hour.webp` arrived with `main` `9307bf3` | | |

## Prompt findings
- K7 (`data/knowledge-rules.json`) is marked exact, but multiplying is exact only when parts fail independently. Built as given; dispatcher to decide.
- K11 leaves out the cache lookup time on a miss and does not say so. Built to the key; dispatcher to decide.
- `curriculum.json`: the goals of L06-S09 ("Rebalance shards") and L13-S05 ("without sending one twice") promise something else than the stations teach. Lead D to reword.

## Next
- MERGE READY sent: control fix (536 case screens at 4 sizes, 0 faults), `hideLimit`, `needs`, `rulingLines`, limiter and zones diagrams, gold summary, K7 and K11 notes, and `data-ga-action` names `run`, `minus`, `plus`, `node:<id>` (three families and L04-S09 played by name).
- Known, not fixed: a long meter wraps "Met" to a second line; locked `run` and `node:*` stay in `legalActions` after Run and do nothing.
- The dispatcher runs `tools/build.mjs` after the merge. Lead A to call `rulingLines` in `ui/play-host.js`.
- Line 12: rules, 14 families, three reviews and one fix round done, line check 0 failures, merged into `lead/c-sim`, MERGE READY sent. Six changed boards seen on the phone size only after the fixes.
- Line 11 (`c/L11`, `../c-sim-L11`): rules, 15 families, three reviews done; fix round running (`docs/briefs/c-fix-L11.md`). Then line check, merge, MERGE READY. Asked lead D whether OpenID Connect Core and MDN are allowed sources; both kept until told otherwise.
- Readouts: every number on the build board and in its ruling lines has the places of its target, cut toward missing it (0.9899999 against 0.99 reads 0.98). `tests/c/format-check.mjs`: 72324 readouts, 0 faults.
- Recheck of lines 11 and 12 done: 608 screens, 0 faults, nothing blocks play (`docs/reviews/recheck-L11-L12.md`). `must-wait` cases reordered after it.
- After both lines: rerun play-by-name when lead B's board names are on `main`. Cause steps of L11-S02, L11-S03, L12-S08 are lead D's.
