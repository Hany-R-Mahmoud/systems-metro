# Brief a-sweep

Goal: all 114 stations open and start on the build the owner is about to play. You change nothing but your notes.
Files you own: `docs/worker-notes/a-sweep.md`.
Read: `docs/worker-notes/a-full.md` (how the last sweep was scripted, and its flags that are not faults).

The game is already served, read only, at `http://127.0.0.1:24724/game/index.html`: start no server and stop none. Build nothing. `?seed=1` and a prepared save are fine.
One browser script per size (1280x800, 390x844, 360x640), at most two sizes at a time because the machine is busy, one tab each, no screenshots except of what the script flags.
1. All 114 cards: card drawn, picture and diagram drawn, no points cut after More, Start on the screen, no text wider than its box, no sideways scroll.
2. Start on each: first challenge drawn, Run on the screen, and where a control is hidden below, the "more below" line shows.
3. On one station of every line, press Run on an untouched or simplest answer, then `skip` where a replay shows: the ruling comes, with Retry or Next on the screen. Then "See it again" (`replay`) once, `skip`, and the ruling is back whole.
4. Console errors and failed requests of the whole run.
Done when: counts for 1 to 4 at each size, and a table of faults: station, size, what, whose file (shell A, template or board B, content D).

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-sweep`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-sweep/`, open them with Read, and fix what looks wrong. Close your sessions when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 35 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-sweep.md`, and report.
Report in 12 lines or fewer: first line "sweep: pass" or "fail", then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-sweep.md`.
