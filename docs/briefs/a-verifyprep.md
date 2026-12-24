# Brief a-verifyprep

Goal: know before the one full verification what `npx ga verify systems-metro` will ask of this game, suite by suite, so nothing fails there for a missing file. Reading only: you run nothing from Game-Anything and open no browser.
Files you own: `docs/worker-notes/a-verifyprep.md`. You change nothing else.

Read, focused:
- `node_modules/game-anything/harness/cli/lib/registry.mjs` (the player checks and which suites a claim switches off), `suites.mjs`, and the files the suites live in (`ux.mjs`, `firstlook.mjs`, `copy.mjs`, `envgate.mjs`, `blind.mjs` and others the registry imports), only the parts that decide pass, fail or not run.
- `node_modules/game-anything/harness/cli/lib/runtime.mjs`: the default `playtest` values, and where the players `idle`, `random`, `informed` and `misconception` come from (`window.__GA_AGENTS__`).
- `systems-metro/ga.json`, `requirements.json`, `design/knowledge.json`, `design/levels.json`, `env-card.md`, `game/src/ga-adapter.js`.

What is known already: `claims.agents` is false; there is no `qa/`, no journeys and no players file in the package; `ga-adapter.js` says `won` only when all 114 stations are done and never says `lost`; `groundTruth` wants `qa/ground-truth.json` with a domain reviewer, two measured runs, an ablation and the owner's own transfer attempt.

Answer, in this order:
1. A table with one row per suite that runs in a full verify: suite, what it needs, what it will say today (pass, fail, not run, or can't tell from reading), the file and line that decides it, and the smallest honest way to fix it: a file to write (who), a value in `ga.json` that is true of this game, or "record as a Game-Anything limit".
2. The players: which file must hold them, their exact interface, and whether an `informed` player can finish within `maxSteps` if a run is one station, one line or all 114. Say what "won" and "lost" would have to mean for `coreLoop` and `outcome` to pass, and whether that would still be true of the game (nothing in it can be lost). Never propose a value that only pleases the tool.
3. What only the owner can supply.
4. The order of work: what can be written now, what waits for the last game change (anything bound to the build digest), and what comes from the verify run itself.
Mark each claim you did not read in the code as a guess.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree. Another worker may work in the same folder on `systems-metro/game/`: leave its files alone.
Rules: no git command that changes anything; no sub-agents; no test suites, browsers, servers or builds; no `npm` or `npx`. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Nobody opens the repository named in `data/owner-words.md` or its site.
Step cap: after about 40 tool calls stop, write what is done and what remains to the notes, and report.
Report in 12 lines or fewer: first line how many suites pass, fail, don't run or can't be told; then the three biggest gaps and who closes them. Details go to the notes.
