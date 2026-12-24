# Brief a-grey

Goal: the build the owner plays at the greybox gate is sound: about two minutes from the title to a result and a retry.
Files you own: `systems-metro/game/styles/{world,card,screens,ui}.css`, `systems-metro/game/src/{main,game}.js`, `src/world/`, `src/card/`, `src/ui/`, `systems-metro/production/evidence/greybox/`, `docs/worker-notes/a-grey.md`. `src/play/`, `src/board/` and `content/` belong to other leads: note a fault, don't fix it.
Read: `docs/worker-notes/a-full.md`, `docs/worker-notes/c-cause-play.md` section "Lead A".

1. Run `node systems-metro/tools/build.mjs` once, serve the game, and play as a newcomer with an empty save and no `?hook=1`, at 390x844, 360x640 and 1280x800 (at 360x640 the replay drawing and the ruling must both be readable): title, Start, how to play, map, Cache Line, station 5 (Eviction: least recently used), card, Start, a wrong answer, replay, ruling, Retry, a right answer, replay, ruling, Next, the second step wrong and right, station done, back on the line. Write down each place where a newcomer could stop: unclear what to do, where to press, what changed, what comes next. Time each part roughly. Stills of each new screen to `production/evidence/greybox/<nn>-<name>-<width>.png`, opened with Read.
2. The same for L04-S01 (`place`) on the phone, wrong once: the right answers are all in view under the board, and a player reading the ruling can still tell what was asked, although the question head is hidden by then (`ui.css`, `.is-ruled .sm-place > .sm-play-head`). If not, bring back the ask itself in one line and hide only the facts under it, with the right answers still in view.
3. L05-S02 on the phone before Run: the cue above Run shows, disappears when the board is scrolled to its end by touch and by keyboard, and a card can still be dragged from the bottom row.
   Also at 360x640, a wrong and a right ruling with the keyboard only: focus starts on the verdict, Tab goes to Retry or Next (drawn beside it), then into the text and its source link. At 390x844 and 1280x800 the text comes first, then the button. Turn 360x640 to 390x844 while a ruling is open: the order follows, nothing is lost.
   And at 360x640 and 390x844, play the replay again from under the ruling: the sheet shrinks to its title, the drawing is whole, at the end the sheet is back whole, the focus is on the button that plays it again, Tab reaches Retry or Next.
4. Sweep again with one script per size, side by side: all 114 cards open, picture and diagram drawn, no points cut after More, Start on the screen, first challenge drawn with Run on the screen, no console error.
Fix small faults in your files. Everything else: a table, worst first, with whose file.
At the end put `game/content/`, `game/sw.js` and `game/art/index.json` back with `git checkout --`.
Done when: 1 to 4 are answered with what you saw, `node --check` passes on changed files and `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-grey`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-grey/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-grey.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-grey.md`.
