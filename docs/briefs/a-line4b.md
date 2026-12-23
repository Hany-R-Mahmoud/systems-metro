# Brief a-line4b

Goal: the rest of line 4, played by hand to its line-complete card. You report; you fix only what is the shell's.
Files you own: `systems-metro/game/src/` except `board/`, `play/`, `icons/`, `sim/`; `systems-metro/game/styles/`; `systems-metro/game/i18n/en.json`; `tests/a/`.
Read: `docs/worker-notes/a-clean.md` (how to repeat cases with `?seed=1`), `src/ui/play-host.js`, `docs/template-views.md` sections 8 and 9.
Before you start run `node systems-metro/tools/build.mjs`, so the service worker's list is right; put `game/content/`, `game/sw.js` and `game/art/index.json` back at the end with `git checkout --`.

Judge no template spacing or sizes: lead B's worker is changing them now. Read the console after each part and write down every error or warning.
1. With the answers in `docs/worker-notes/a-line4.md`: get stations 1 to 6 done quickly (the notes say how; `?seed=1`), then play stations 7, 8 and 9 by hand at 390x844 without `?hook=1`, 9 with a passing build. Then the line-complete card (once only), the map with line 4 done, a reload that keeps it, and station 1 opened again: it deals a level 1 case.
2. Stations 1, 5 (both steps) and 9 at 1280x800, right answers.
3. Add to `docs/worker-notes/a-line4.md` one line per fault: station, what happened, whose file (A shell, B template or board, C build, D content).
Done when: 1 and 2 were seen to work or have a named fault, and shell faults are fixed.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-line4b`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-line4/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-line4.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-line4.md`.
