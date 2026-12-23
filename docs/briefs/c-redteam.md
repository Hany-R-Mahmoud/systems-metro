# c-redteam

Read-only review. Worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim`.
Read `docs/leads/c-sim.md`, `data/contract.md` sections 3, 4 and 6, `docs/contract-amendments.md`, `docs/plan-c.md`, `docs/model-extensions.md`, and the entries with `"play": "rush-hour"` in `data/curriculum.json`.

Find what will break:
- a formula in `docs/model-extensions.md` that is ambiguous, wrong, divides by zero for a legal build, or could be read two ways by the Python and the JavaScript author;
- a rule sentence that is false as engineering, even for a simplified model, or that doesn't match its formula;
- a model where the stated trade-off isn't real: one part always wins, a part never matters, or a check can never fail or never pass within sensible ranges (try numbers by hand);
- a station goal in `curriculum.json` its model doesn't teach;
- files two workers would both write, wrong ordering, a clash with the contract.
Don't open any `_writer/` folder.

Write `docs/red-team-c.md`: one finding per line: severity (high, medium, low), section, problem, fix. No edits to other files, no commits, no sub-agents.
Report in 10 lines or fewer: the high findings only.
