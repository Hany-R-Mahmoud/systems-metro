Goal: apply the reviews of one line, one round.
Files you own, in the worktree the prompt names: `content/knowledge/<line>.json`, `content/lines/<line>/`, the families its stations name and their oracles (gold families excepted), and `docs/worker-notes/d-<line>-fix.md`.
Read: `docs/reviews/facts-<line>.md`, `docs/reviews/originality-<line>.md`, `docs/plan-d.md` sections 2, 3 and 6.
Apply every finding that holds. When a rule changes, follow it through: card points, oracle first, then keys, then `solve.js`. If a finding is wrong, leave the text and give the reason in your notes. A rule whose source doesn't support it is replaced or removed, never re-sourced from memory.
Finish with `node oracle/families/_check/check.mjs --line <line>` passing.
Rules: no git commits, no sub-agents, no web. One simple command at a time with absolute paths. Never `pkill` or kill by name. Step cap about 50 tool calls.
Report in 12 lines or fewer: findings applied, findings rejected with the reason, check result.
