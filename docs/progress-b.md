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

- 2026-12-23: `docs/plan-b.md` and `docs/template-views.md` version 1 committed. Wave 1 running: w1 pieces, w2 board, w3 play core, and the red-team.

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
1. Contract section 4 gives bare answer shapes (a list, a map); the gold keys are objects with several facts, and `lru-evict` keeps repeats and order. Built to the keys: `view.expect` maps `solve` output to the template's answer, and `judge` in `play/answer.js` compares. Lead A should call `judge` instead of comparing `answer` with `solve(c)` directly.
2. `availability` keys hold up to 18 decimals, which no player can set. The dial asks for 4 places and the key is rounded half up.
3. The contract gives no owned place for unit checks. They sit in `game/src/play/_checks/` and beside the modules until the dispatcher names another folder.

## Next
- Wave 1 workers report: review diffs, `node --check`, commit on `b/w1` to `b/w3`, merge into `lead/b-board`, remove their worktrees.
- Read `docs/red-team-b.md`; apply what holds to the plan and `docs/template-views.md`.
- Write briefs `b-w4` (`order`) and `b-w5` (`mark`), launch, then the first code MERGE READY.
