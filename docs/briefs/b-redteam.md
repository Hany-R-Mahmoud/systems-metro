Read-only review of a plan. Read `docs/plan-b.md`, `docs/template-views.md`, `docs/leads/b-board.md`, `data/contract.md` sections 3 to 5, `docs/contract-amendments.md`, and the gold files in `data/cases/` and `data/expected/` (not `rush-hour`).

Find what will break: a gold case the view examples can't express or would judge wrongly; an answer shape that two readers would build differently; board state that lead C's `build` template or a card would lack; a contract between modules that a worker can't build without asking; files two workers would both write; a move that can't work by keyboard or on a 390 px screen; station types in `data/curriculum.json` that no template with these fields could play (check all 13 lines by title and goal, name the station ids).

Write `docs/red-team-b.md`: one finding per line, most serious first, with the section, the problem and the fix. At most 25 findings. Edit no other file. No commits, no sub-agents. Read files with Read, search with Grep or `rg`, simple single commands only.
Report in 10 lines or fewer: the five most serious findings.
