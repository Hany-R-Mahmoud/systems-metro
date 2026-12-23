# Systems Metro, lead B (Board) progress

## Tasks
- [x] Plan, view language and red-team
- [x] B1: board and the 17 pieces
- [x] B2 first half: play core, `order`, `mark`, `docs/template-views.md`; first MERGE READY
- [ ] B2 second half: `trace`, `place`, `connect`
- [ ] B3: `sort`, `dial`, keyboard and phone passes for all seven
- [ ] Amendment 4: replay, cause entries, card into board (views version 3 written)
- [ ] Last MERGE READY

## Phase notes
- 2026-12-23: read COMMON, brief, spec, contract, amendments and gold data. No tests or typechecker are installed (`typescript` and `jsdom` absent), so the typecheck is `node --check` and unit checks use `node --test`, with Playwright for the mount checks.

- 2026-12-23: `docs/plan-b.md` and `docs/template-views.md` version 1 committed. Wave 1 running: w1 pieces, w2 board, w3 play core, and the red-team.

- 2026-12-23: red-team, 25 findings, applied in plan and views version 2 (`1fa9a6a`). `judge` merged with 41 gold cases (`9022375`); it also matches `rush-hour` on 9 of 9 cases. Board merged: layout and board checks pass, screenshots skipped by default. A zone frame got a negative size in a 0 or 1 px box; fixed in `6832989`.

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
| w10 dial | 1 | 0 |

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
- w7 `place` is finished and uncommitted in `.worktrees/b-board-w7`. The owner's safety hook refused the merge command twice (`timeout` out of range). Waiting for the owner's word or for them to run it. Then make `b-board-w10` for `dial`.
- Merged: `order`, `mark`, `trace`, `connect`, `dial`. Running: w9 `sort`, in `.worktrees/b-board-<id>`. When one reports: review, commit on its branch, merge, remove its worktree.
- When all seven are in: w11 for amendment 4 and the shared fixes, brief `docs/briefs/b-w11.md`, from `docs/template-views.md` sections 8 to 10: `play/replay.js`, `handle.replay` in every template through the frame, `entry` in strips, a check that no template animates or uses `getBoundingClientRect` inside `mount`, `reveal(expected, result)`, and `check-view` for `accepts`, `replay` and views without `expect`.
- Then w12: keyboard and phone pass over all seven, and the board's own words moved out of `board.js` so the shell can replace them.
