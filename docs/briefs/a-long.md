# Brief a-long

Goal: the longer rule sentences of amendment 11 read well in the ruling on a phone.
Files you own: `docs/worker-notes/a-long.md`, stills in `systems-metro/production/evidence/greybox/` from 240 on. Change no game code: a fault goes in the notes with its file.

1. Wrong and right rulings by real input, `?hook=1&seed=7`, at 360x640, 390x844 and 844x390 (touch): L04-S05 step 1 (K6), L04-S09 (K9 to K12, a `build`: a failing and a passing design), one station whose ruling names K3 or K4, and one that names K7. Find the last two through `systems-metro/game/content/lines/` and `families/*/family.json`. For each: the verdict, Retry or Next and the sentence on the wrong answer whole without scrolling; how many whole lines show; the text scrolls by touch to its last line; "Simplified model" shows once and only where it belongs. Look at every picture.
Done when: a table (station, rule, size, lines shown, pass or fail).

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no other test suites and no production builds (test once). No `npm` or `npx` command that could fetch a package. Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Use `agent-browser` (session `a-long`, run `agent-browser skills get core` first), or Playwright as in `tests/journeys/`. One browser at a time. Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Debug pictures go under `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-long/` and are deleted when done. Close the session and stop your server.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to the notes, and report.
Report in 12 lines or fewer: first line "long rulings: pass" or "fail", then the points, files touched, checks, open issues. Details go to the notes.
