Goal: Python oracles for the four gold families, from a literal reading of the rules.
Work in: /Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/d-content
Files you own: `oracle/families/cache-aside.py`, `ttl-fresh.py`, `lru-evict.py`, `availability.py`, and `docs/worker-notes/d-gold-oracle.md`. Edit nothing else.
Read: `data/knowledge-rules.json` (rules K1 to K8), `data/cases/<family>.json`, `docs/plan-d.md` section 3 (the paragraph "Python oracle"), `data/contract.md` section 3.4.
Do not open any `_writer/` folder or `gen_gold.py`, and do not look at `solve.js` files. Another worker writes those at the same time.
Steps:
1. For each family write the oracle from the rules and the cases only. Do not open `data/expected/` yet.
2. Interface: read `{"cases": [...]}` JSON on standard input, print `{"family": "...", "answers": [...]}`. Standard library only; decimals with `fractions` or `decimal`, printed in plain notation without trailing zeros.
3. Now open `data/expected/<family>.json` for the output shape (field names) and compare every answer with a parsed JSON comparison (field order does not matter).
4. A mismatch in a value, not in a field name, is a finding: write the case, your answer, the key, and which reading of the rule each comes from. Then fix the reading so all keys match. Never change the keys.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Never `pkill` or kill by name. Step cap about 40 tool calls.
Done when: 0 differences in all four families (8, 12, 12 and 9 cases).
Report in 12 lines or fewer: differences per family before and after, findings, files.
