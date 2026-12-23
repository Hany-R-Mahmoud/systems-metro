Goal: the check tool, and `solve.js` plus `family.json` for the four gold families.
Work in: /Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/d-content
Files you own: `tests/d/check.mjs`; `solve.js` and `family.json` in `content/families/cache-aside`, `ttl-fresh`, `lru-evict`, `availability`; `docs/worker-notes/d-gold-solve.md`. Edit nothing else; `cases.json` and `expected.json` there are unchanged gold copies.
Read: `docs/plan-d.md` sections 1 to 4 and 6, `data/contract.md` sections 3 to 5, `data/knowledge-rules.json` (K1 to K8), the four gold files in `data/cases/` and `data/expected/`.
Update 2026-12-23: `docs/plan-d.md` sections 3, 4 and 6 changed after contract amendment 2 and lead B's `docs/template-views.md`; the plan wins over the steps below. The tool lives in `tests/d/check.mjs`, the hand-written answers in `tests/d/answers/`.
Steps:
1. `solve.js` per plan section 3 and 4: `solve`, `generate`. `generate` varies what the case file's `replay` says; include the boundary cases (equal age and lifetime; availability equal to its target) among the seeds. Availability uses exact scaled BigInt arithmetic.
2. `family.json`: templates `order`, `mark`, `mark`, `dial`; the rules each family decides; `view` is lead B's gold view, copied.
3. `check.mjs` per plan section 6. Plain Node, no packages. It runs each Python oracle with `execFileSync('python3', [file], {input, timeout: 60000})` once per family for the cases and once for all seeds together. Compare parsed JSON, not text; an answer with `"orderMatters": false` compares its steps as a set. Gold families (`cache-aside`, `ttl-fresh`, `lru-evict`, `availability`) are checked against their own shape: they have no `answer` in their keys. A family with template `build` is lead C's: check only that a station names it. A missing file is one failure line, not a crash.
4. Another worker writes the four Python oracles at the same time. If they are not there yet, finish the rest and run the check at the end; do not write them yourself.
5. Prove the tool can fail: on a copy in the scratch folder `.logs/check-proof/`, change one key and one card point to 170 characters, and see it report both. Delete the copy.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Never `pkill` or kill by name. Step cap about 40 tool calls.
Done when: `node tests/d/check.mjs` passes on the four families (or fails only on oracles not written yet).
Report in 12 lines or fewer: check summary, files, open issues.
