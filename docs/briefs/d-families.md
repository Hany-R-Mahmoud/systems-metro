Goal: the challenge families the prompt names, for one line: oracle, cases, keys, `solve.js`, `family.json`.
Files you own, in your worktree: `content/families/<family>/` and `oracle/families/<family>.py` for each family named, `tests/d/answers/<family>.json`, and `docs/worker-notes/d-<line>-families-<a or b>.md`. Edit nothing else.
Read: `docs/plan-d.md` sections 2, 3 and 6 (binding), lead B's `docs/template-views.md` (sections 2 to 6), `docs/worker-notes/d-<line>-design.md` (your families only), the rules they use in `content/knowledge/<line>.json`, and one finished gold family (`content/families/lru-evict/` and `oracle/families/lru-evict.py`) as the pattern.
For each family, in this order:
1. The Python oracle, from the rules and the design.
2. `cases.json`: at least 8 cases, with the boundary and the tempting mistake.
3. Work each case out by hand from the rule, then compare with the oracle's output. When they agree, save `expected.json`. If they differ, find which is wrong from the rule's wording.
4. `solve.js` (`solve`, `generate(seed, tag, level)`; level 1 is harder, and `levels` in `family.json` says how), `family.json` with its `view`, and the hand-written right and wrong answers, then `node tests/d/check.mjs --family <family>` until it passes.
5. If the first case in `cases.json` is a poor opener (the boundary, or one that doesn't show the rule), move a plain case to the top of the file.
If a design can't be played with its template, is ambiguous (two right answers), or contradicts its rule, fix the design in the smallest way and say so in your notes.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Never `pkill` or kill by name. Step cap about 50 tool calls; then write what remains in your notes and report.
Done when: the check passes for every family named.
Report in 12 lines or fewer: families done, cases per family, check result, design changes, open issues.
