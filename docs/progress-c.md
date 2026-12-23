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

## Rounds
- c-oracle 1, c-redteam 1, c-engine 2 (second: amendment 2 shapes)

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
- Running: c-oracle-ext, c-build, c-engine-ext. Then the four family workers (`docs/briefs/c-fam-1..4.md`), the board step, and the fact and originality reviews.
