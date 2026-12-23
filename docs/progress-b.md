# Systems Metro, lead B (Board) progress

## Tasks
- [ ] Plan, view language and red-team
- [ ] B1: board and the 17 pieces
- [ ] B2 first half: play core, `order`, `mark`, `docs/template-views.md`; first MERGE READY
- [ ] B2 second half: `trace`, `place`, `connect`
- [ ] B3: `sort`, `dial`, keyboard and phone passes for all seven
- [ ] Remove `game/src/play/_dev/`; last MERGE READY

## Phase notes
- 2026-12-23: read COMMON, brief, spec, contract, amendments and gold data. No tests or typechecker are installed (`typescript` and `jsdom` absent), so the typecheck is `node --check` and unit checks use `node --test`, with Playwright for the mount checks.

## Rounds

| Step | Worker rounds | Review rounds |
|---|---|---|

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

## Next
- Write `docs/plan-b.md`, `docs/template-views.md` and the wave 1 briefs.
