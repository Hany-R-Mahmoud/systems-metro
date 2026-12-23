Goal: the cause families the prompt names.
Work in the worktree the prompt names. Files you own: `content/families/<family>-cause/`, `oracle/families/<family>-cause.py` and `tests/d/answers/<family>-cause.json` for each family named, the station files that get the step (only to add it), and `docs/worker-notes/d-<line>-cause.md`. Edit nothing else.
Read: `docs/plan-d.md` sections 3 and 8 (binding), section 5 of `systems-metro/design/concept.md`, `docs/template-views.md` sections 5, 8 and 9, the rules in `content/knowledge/<line>.json`, the call family of the same station, and `content/families/lru-evict-cause/` with its oracle as the pattern.
For each family: settle the goal, the limits and the tempting belief; the Python oracle; at least 6 cases with keys worked out by hand; `solve.js` with `solve`, `accepts`, `judge`, `generate(seed, tag, level)` and, where a shelf or a board shows the outcome, `replay`; `family.json` with its view; the step in the station file after the call step.
A cause step uses only rules the line already has. If the goal needs a fact no rule states, change the goal.
Everything the player needs is on the board: the inputs, the goal, the limits. The `ask` states the goal and never the way to it.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Never `pkill` or kill by name. If a hook or permission check blocks a command, retry it once later; if it fails again, stop that part and report the exact error. Step cap about 45 tool calls.
Done when: `node tests/d/check.mjs --family <family>-cause` has 0 failures of its own for each.
Report in 12 lines or fewer: families, cases, share of right answers, belief and extremes per family, open issues.
