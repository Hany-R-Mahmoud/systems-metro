# Brief a-final3

Goal: the five looks a-final2 could not run (the machine was too busy), and one fix on the smallest phone. The turned phone comes first: it is the only one that can stop a player.
Files you own: `systems-metro/game/src/ui/play-host.js`, `systems-metro/game/styles/ui.css`, `systems-metro/production/evidence/greybox/`, `docs/worker-notes/a-final3.md`.
Read: `docs/worker-notes/a-final2.md` only. Its script for point 1 (never run) and helpers: `p1.mjs` and `lib.mjs` in `/private/tmp/claude-502/s/987697445908/scratchpad/a-final2/`.

Before each browser run read the first number of `uptime`. Above 20: wait with `sleep 100` and read it again, at most 3 times; still above 20, write down what is left and report at once. The lead starts you when the machine is free.

Write ONE script per point that drives a fresh browser session and saves its stills, run it, then look at the stills. In this order:
1. L04-S05 with a wrong ruling open: 390x844 to 844x390 and back: ruling and button reachable after each turn. Then height only, 390x844 to 390x760, after scrolling the board: the scroll stays. The code is `turned()` in `play-host.js`; it has never run in a browser since its last change.
2. L01-S06 (`mark`) wrong at 390x844 and 360x640: nothing cut by the scroll in `settle()`.
3. L01-S01 (`trace`) with 3 stops only, at 390x844: the sentence about the short route appears once, is true, and fits.
4. L09-S07 card at 360x640 and 390x844: no point cut on any page of More, last page's button reads "Less", Start on the screen.
5. L06-S05, the `ring-place-cause` step: does the replay's first picture, the new node joining between two neighbours, agree with its caption?
6. Fix: L04-S05 step 1 at 360x640, after Retry, with a case whose reads wrap to two rows, right ruling: the top of the reads list is cut. In `settle()` or the phone rules of `ui.css`: the list is whole, or fully out of view if it can't fit with the player's answer. Look again at the wrong ruling of the same case, and at 390x844.
Stills to `production/evidence/greybox/`, numbers 106 to 118, then from 120 on. Fix only what stops or misleads the player on point 1, and point 6; the rest in a table with whose file.
Done when: an answer for 1 to 6, `node --check` on changed files, `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no test suites, journeys or production builds (test once). No `npm` or `npx` command that could fetch a package. Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at the size in question with `agent-browser` (session `a-final3`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-final3/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 40 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-final3.md`, and report.
Report in 12 lines or fewer: first line "turned phone: pass" or "fail", then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-final3.md`.
