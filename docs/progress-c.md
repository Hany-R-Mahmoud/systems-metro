# Lead C (Simulator) progress

## Tasks
- [x] Oracle: `oracle/sim/model.py` equals the rush-hour and availability keys
- [x] C1: model engine in `systems-metro/game/src/sim/`
- [ ] C2: `build` template in `systems-metro/game/src/play/build/`
- [ ] C3: model extensions, line 13 scenarios, last station of lines 3, 4, 5, 6, 7 and 9
- [ ] Merged into `main` by the dispatcher

## Phase notes
- 2026-12-23: started; spec, contract and amendment 1 read.
- 2026-12-23: oracle equals the gold keys (9 of 9, 9 of 9). Engine equals the oracle on the 9 gold cases and 200 seeds. Red-team: 21 findings, applied or accepted (`docs/plan-c.md`).
- 2026-12-23: 13 extension kinds: engine equals the oracle on 100 to 200 random scenarios per kind, `solve` and `report`, 0 differences. Hand-worked cases: 26, 0 differences.
- 2026-12-23: `build` template first version (own SVG diagram) merged; seen by its worker at 390x844, 358x620, 1000x600 and 1280x800.

## Rounds
- c-oracle 1, c-redteam 1, c-engine 2 (second: amendment 2 shapes), c-oracle-ext 1, c-engine-ext 1, c-build 1

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- Workers: `owf-worker`, sonnet, effort high (owner decision D8). Checks: own unit checks only.

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | Owner images missing (rush-hour opening card) | `assets/` absent | The owner generates them from `visual-assets-prompt.md` |

## Prompt findings

## Next
- Running: c-fam-1 to c-fam-4 in `../c-sim-fam1..4`.
- Then c-board (`docs/briefs/c-board.md`), once lead B's board is on `main`; then fact and originality reviews; then remove `systems-metro/game/src/sim/_dev/`.
