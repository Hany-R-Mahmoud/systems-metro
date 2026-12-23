Goal: the check tool can check cause steps and levels, and the first cause family, `lru-evict-cause`, exists as the pattern for the others.
Work in the worktree the prompt names. Files you own: `tests/d/check.mjs`, `content/families/lru-evict-cause/`, `oracle/families/lru-evict-cause.py`, `tests/d/answers/lru-evict-cause.json`, `content/lines/L04/L04-S05.json` (only to add the step), `docs/worker-notes/d-cause-tool.md`. Edit nothing else.
Read: `docs/plan-d.md` sections 3, 6 and 8 (binding), amendment 4 in `docs/contract-amendments.md`, section 5 of `systems-metro/design/concept.md`, `docs/template-views.md` sections 5, 8 and 9 (the last has the view of this family).
Steps:
1. `lru-evict-cause` (rule K6). Case: `capacity`, `before` (the reads that fill the cache), `add` (how many reads the player may add, chosen from the keys present), `after` (one new key), `target` (the key that must leave). The concept's example is the first case: capacity 3, reads A B C, up to two extra, then D, goal B. Right answers are A, A A, A C and C A, and no others. The tempting belief is that the oldest key leaves; its holder adds nothing. Oracle first, then keys by hand, then `solve.js` with `solve`, `accepts`, `judge`, `generate` and `replay`.
2. `check.mjs`: the cause checks of plan section 8 and the levels of section 3. Every family also runs its seeds at level 1 against the oracle, and `levels` is required in `family.json`. Lead C's families stay skipped.
3. Add the step to L04-S05 after the call step, `required: true`.
4. Prove the new checks can fail: on a copy in `.logs/`, make `judge` accept the belief answer and see it reported. Delete the copy.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Never `pkill` or kill by name. If a hook or permission check blocks a command, retry it once later; if it fails again, stop that part and report the exact error. Step cap about 45 tool calls.
Done when: `node tests/d/check.mjs --line L04` has 0 failures in line 4's own files, with only the known PENDING lines.
Report in 12 lines or fewer: check result, level 1 result over all families, open issues.
