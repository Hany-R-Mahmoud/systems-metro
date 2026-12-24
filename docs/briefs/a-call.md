# Brief a-call

Goal: the ruling still works now that every wrong answer on a call step gets one more sentence (`notes`, from `src/play/notes.js`), such as "You missed 2 and picked 1 that does not belong.".
Files you own: `systems-metro/game/styles/{card,ui}.css`, `systems-metro/game/src/card/`, `src/ui/`, `systems-metro/production/evidence/greybox/`, `docs/worker-notes/a-call.md`. `src/play/`, `src/board/` and `content/` belong to other leads: note a fault, don't fix it.
Read: `docs/worker-notes/a-grey3.md` (how to play and test).

The built files are committed, so build nothing. Serve the game on your port, fresh browser session, `?seed=1`. A script that sets a wrong answer is fine; look at every still with Read.
1. One wrong answer on each of these, at 360x640 and 390x844: `sort` L01-S04, `mark` L01-S06, `dial` L02-S03, `order` L01-S02, `trace` L01-S01, `connect` L03-S04 step 2, `place` L04-S01. In each ruling: the sentence shows once and is true for the answer given; it is not said again by the end line above the ruling or by a "Wrong" box; the text fits or scrolls inside the sheet; Retry is on the screen and can be pressed; the right answer, where the template shows one, is in view.
2. L04-S05 at 390x664, from the title: step 1 wrong, replay by `step` to the end, Retry, right, Next, step 2 wrong and right, station done, back on the line. This is the path the owner plays: anything that stops or misleads a newcomer is a fault.
3. L06-S05, the `ring-place-cause` step: the replay opens with the new node joining between two neighbours; say whether the picture and its caption agree.
4. On L04-S05 with a ruling open: 390x844 turned to 844x390 and back. The ruling is in view after each turn. Then change only the height (390x844 to 390x760) after scrolling the board: the scroll stays where it was.
Stills to `production/evidence/greybox/`, numbers from 80 on. Fix small faults in your files; the rest in a table, worst first, with whose file. Wording faults: note them.
Done when: a table for 1 (7 templates, 2 sizes) and an answer for 2 to 4, `node --check` on changed files, `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-call`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-call/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 45 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-call.md`, and report.
Report in 12 lines or fewer: first line "call notes: pass" or "fail", then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-call.md`.
