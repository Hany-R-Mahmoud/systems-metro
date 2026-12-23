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
- On `main`: specs C1 to C3, lines 11 and 12, their three cause steps, and `judge` notes (what the answer caused) in all three.
- Ready on `lead/c-sim`: K1123 cites RFC 9846; browser reruns after lead B's update (`docs/reviews/rerun-L11-L12.md`: 664 screens, nothing blocks play; `docs/worker-notes/c-play.md`: 536 case screens, 0 faults); the 12 cause steps of lines 2, 3, 5, 6, 7 and 8 played (`docs/worker-notes/c-cause-play.md`: nothing blocks play).
- Running: L11-S02, L11-S03 and L12-S08 played in the real game, with the new ruling sentences and the longest thief time on a phone (branch `c/play-L1112`).
- Then: the 8 cause steps of lines 9 and 10, when the dispatcher says they are on `main` (brief `docs/briefs/c-cause-play.md`).
- Known, not lead C's files: the points for lead B in the shared note `c-sim-interfaces.md`.
- Update the K1130 link when draft-ietf-httpbis-rfc6265bis is published as an RFC.
- Not checked: real finger drags, a screen reader, Safari, Firefox.
- Last: the final note, ending `DONE: C`.
