# d-gold-solve

Done: `tests/d/check.mjs`, `tests/d/answers/` for the four gold families, and `solve.js` plus `family.json` for each.
`oracle/families/_check/` is removed (contract amendment 2).

Checked 2026-12-23:
- In this worktree: 4 families, 41 cases, 800 seeds, 0 failures. Views and check-view print SKIPPED.
- On a scratch copy with lead B's unmerged `answer.js` and `bind.js` (from `.worktrees/b-board-w3`): views and samples pass.
- On the copy with one changed key and a 170-character card point: both reported. Copy deleted.

For family writers:
- `replay` must contain the word "fixed" for the 20-distinct-cases limit.
- Without `--line`, only station files that exist are checked.

Open:
- Rerun once lead B's `answer.js` and `tests/b/check-view.mjs` are merged. The check-view call has never run against the real tool.
- Root `package.json` has no `"type": "module"`, so Node prints a warning (dispatcher's file).
