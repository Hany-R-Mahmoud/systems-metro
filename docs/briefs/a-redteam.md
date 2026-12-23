# Brief a-redteam

Goal: read-only review of `docs/plan-a.md`.
Read `docs/plan-a.md`, `data/contract.md`, `docs/contract-amendments.md`, `data/curriculum.json` (shape only), the `data/cases` and `data/expected` files, and the spec `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/system-design-metro-game/main-prompt.md`.
Find what will break: rules read wrongly against `data/expected/`; files two workers would both write; missing owners; ordering that blocks a wave; anything the journeys J1, J2, J3, J9, J10, J11 and J12 need that the plan lacks; clashes with the four interfaces other leads build to (contract sections 3 to 5); ways a template's answer can't be compared with a key; service worker and offline traps (first load, module imports, version change); save traps (two tabs, private mode, newer version).
Write `docs/red-team-a.md`: one finding per line, most serious first, each with the plan section, the problem and the fix. Edit no other file.
Work in `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell`. No commits, no sub-agents, no servers, no tests.
Report in 10 lines or fewer.
