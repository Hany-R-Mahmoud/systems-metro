# Systems Metro: lead D (Content) progress

## Tasks
- [ ] P1: plan, red-team, gold oracles equal to the four gold keys
- [ ] D1: line 4, the slice
- [ ] D2: lines 1, 2, 3
- [ ] D3: lines 5, 6, 7
- [ ] D4: lines 8, 9, 10
- [ ] D5: lines 11, 12

## Phase notes
- 2026-12-23: spec, contract, amendment 1 and lead brief read.

- 2026-12-23: gold oracles equal the gold keys, 0 differences in 41 cases (cache-aside 8, ttl-fresh 12, lru-evict 12, availability 9); re-run by the lead.

## Rounds

## Executor notes
Workflow: orchestrator-workflow loaded via Skill tool on 2026-12-23
Database: none
Game harness: game-anything 7c16186727f937c0a5867d16f800a1b27e39d1a5
- `owf-worker` has no web tools. Workers that must open sources (rules writers, fact and originality reviewers) run as `general-purpose` with `model: "sonnet"`, `effort: "high"`. All others run as `owf-worker`.

## Appendix D — Deferred blockers

| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1 | 19 owner images missing (shared) | `assets/` absent | The owner generates them |

## Prompt findings
- K1 to K4 don't say what a write-through read does on a miss. No gold case has one, so the generator leaves it out.

## Next
- Wave 1 running: gold oracles, check tool with gold `solve.js`, red-team (all in this worktree); rules and cards for L04 (`.worktrees/d-content-L04`) and L01 (`.worktrees/d-content-L01`).
- Then: apply red-team, merge gold work into `d/L04`, L04 family writers, two reviewers, fix, `MERGE READY`.
- Asked the dispatcher for a contract amendment: `play(c)` as the bridge between keys and templates (`docs/plan-d.md` section 3).
- Lines unassigned: 2, 3, 5 to 12. Running: 4, 1. Merged: none.
