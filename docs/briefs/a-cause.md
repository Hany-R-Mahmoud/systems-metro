# Brief a-cause

Goal: play the "make it happen" steps of line 4, which nobody has seen on a screen yet. You report; you fix only what is the shell's.
Files you own: `systems-metro/game/src/` except `board/`, `play/`, `icons/`, `sim/`; `systems-metro/game/styles/`; `systems-metro/game/i18n/en.json`; `tests/a/`.
Read: `docs/worker-notes/a-clean.md` (how to repeat cases with `?seed=1`), `src/ui/play-host.js`, `docs/template-views.md` sections 8 and 9.
Before you start run `node systems-metro/tools/build.mjs`, so the service worker's list is right; put `game/content/`, `game/sw.js` and `game/art/index.json` back at the end with `git checkout --`.

Judge no template spacing or sizes: lead B's worker is changing them now. Read the console after each part and write down every error or warning.
1. L04-S04, S05, S06 and S08 at 390x844: finish the first step (answers: `docs/worker-notes/a-clean.md` says how to print them), then in the second step, the one that gives an outcome and asks the player to cause it: a wrong answer that a player with the common wrong belief would give, its replay, the ruling, Retry, a right answer, its replay, Next. Can a new player tell from the screen alone what is given, what is asked and where their own moves go? Say so plainly for each.
2. The second step of each once at 1280x800, right answer.
3. The ruling of L04-S09 shows its own model's source as "Systems Metro, the Build Under Load model", and "Simplified model" only once.
4. L04-S08, phone, after the ruling: the sheet covers the third dial and the board above scrolls with no cue. In the host only (`styles/ui.css`, `src/ui/play-host.js`): the board area shows the same cue as the ruling text while there is more below, and is reachable by keyboard. Check that it doesn't show on boards that fit.
5. `docs/worker-notes/a-cause.md`: one line per fault: station, step, what happened, whose file (A shell, B template or board, C build, D content). Name the one second step that shows the idea best, for the owner's style gate.
Done when: all four second steps were played wrong and right, and 4 is in.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-cause`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-cause/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-cause.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-cause.md`.
