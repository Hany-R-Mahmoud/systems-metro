# Contract amendments

These amend `data/contract.md`. Where they differ, this file wins. Only the dispatcher edits it.

## Amendment 1, 2026-12-23, before the leads started

1. **Worktrees.** Each lead works in `<build>/.worktrees/<lead>` on its branch: `a-shell` on `lead/a-shell`, `b-board` on `lead/b-board`, `c-sim` on `lead/c-sim`, `d-content` on `lead/d-content`. `<build>` is `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro`, the `main` checkout. Leads and workers never edit files in the `main` checkout.
2. **Worker worktrees.** A parallel worker gets `<build>/.worktrees/<lead>-<worker id>` on branch `<lead letter>/<worker id>`, cut from the lead's branch. Each worktree gets four links to the shared installs: `node_modules`, `.claude`, `.agents`, `.codebuddy`, each made with `ln -s ../../<name> <worktree>/<name>`. Remove a worker's worktree with `git worktree remove` once its work is merged.
3. **Progress files.** Root `PROGRESS.md` and `REPORT.md` belong to the dispatcher. Wherever the lead playbook says `PROGRESS.md`, a lead uses `docs/progress-<a|b|c|d>.md` in the same shape, with the `Workflow:` line first under `## Executor notes`. Plans are `docs/plan-<lead>.md`; red-team notes are `docs/red-team-<lead>.md`; briefs are `docs/briefs/<lead>-<id>.md`; worker notes are `docs/worker-notes/<lead>-<id>.md`.
4. **Effort.** Leads run at effort high (owner's choice, 2026-12-23). Workers run with `model: "sonnet"` and `effort: "high"`.
5. **Verification.** Leads and their workers run typechecks and the unit checks of their own files only. `ga verify`, journeys and the production build run once, on `main`, started by the dispatcher.
6. **Game scaffold.** Lead A runs `ga init --adopt` and asks for a merge as soon as the scaffold, the folder skeleton and the colour tokens exist. Until that merge reaches them, leads B and C build their modules in the folders the contract gives them and check them with a plain test page they own under `game/src/play/_dev/` or `game/src/sim/_dev/`, removed before their last merge.
