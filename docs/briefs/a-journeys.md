# Brief a-journeys

Goal: one command that plays the finished game like a person, on a phone and on a desktop, for the dispatcher to run once on `main`.
Files you own: `tests/journeys/` (new), `docs/worker-notes/a-journeys.md`. You change nothing under `systems-metro/`: a fault in the game goes in the notes with whose file it is.
Read: `systems-metro/game/src/ga-adapter.js`, `systems-metro/game/src/ui/play-host.js` (`solutionFor`), `systems-metro/game/src/save.js`, and the start of each `systems-metro/game/src/play/<template>/index.js` for how it is answered by tap. Buttons carry `data-ga-action`. Replay buttons: `step`, `skip`, `next`, `replay`, `back`; leave 350 ms between presses of `step`.

Write `tests/journeys/run.mjs` with plain Node and the `playwright` package already in `node_modules` (`channel: 'chrome'`, headless). Install and fetch nothing: if a browser is missing, say so and stop. It starts its own server for `systems-metro/game` on a free loopback port, and closes server and browser at the end, on a failure too.

Command: `node tests/journeys/run.mjs [--only <name>] [--size 390|1280]`. One line per journey and size: `pass`, `fail` with the step, the expected and the seen, or `known` for an allowed failure. Exit code 1 on any `fail`. Every wait has a limit; the whole run has one too.

Sizes: 390x844 with touch, and 1280x800. Each journey starts from an empty save in a fresh context, uses real taps or clicks and the keyboard only where a person would, and fails on any page error, console error or failed request.
1. `newcomer`: title, Start, How to play, Got it, line 4, station 5, Start, the first step right, See it again, Next, the second step right, back on the line with station 5 done.
2. `retry`: L04-S05 answered wrong, the ruling says so, the right answer shows, Retry gives a new case of about the same size, then right.
3. `line-end`: a save with every step of line 4 done but the last; play that last step by hand; the line-complete card shows, then the map shows the line as done.
4. `saved`: finish a station, reload, the progress is there; the address opens the same place; Back and Forward work.
5. `types`: one station of each of `mark`, `order`, `sort`, `trace`, `place`, `connect`, `dial`, `build`, answered right by taps (`?hook=1` may open the station and give the right answer; it may not submit it); the ruling says it holds.
6. `sideways`: 844x390 with touch, the same eight stations: every card or control and Run can be reached and pressed. Until lead B's fix is on `main` this one reports `known`, not `fail`; one constant at the top turns that off.

Never weaken a check to make it pass. No fixed sleep where a condition can be waited for.
Try each journey while you write it, with `--only`, one at a time, never two browsers at once. Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then write on without running. Another worker may be using port 4315 and the same folder's `systems-metro/`: leave both alone.
Done when: all six exist, each has been run once at both sizes with its result in the notes, `node --check` passes, and a last full run's lines are in the notes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Ports: any free one from 4316 to 4329. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no other test suites and no production builds (test once). No `npm` or `npx` command that could fetch a package. Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Pictures for debugging go to `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-journeys/`, never into the repository; delete them when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to the notes, and report.
Report in 12 lines or fewer: first line how many journeys pass, fail or are known at each size, then faults found in the game with whose file, files touched, what was not run. Details go to the notes.
