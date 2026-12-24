# Brief a-final

Goal: the last look before the owner plays: the final build, unchanged by you unless something stops the player.
Files you own: `systems-metro/game/src/ui/play-host.js`, `systems-metro/game/styles/ui.css`, `systems-metro/production/evidence/greybox/`, `docs/worker-notes/a-final.md`.
Read: `docs/worker-notes/a-call2.md` only.

Serve the game on your port. Write ONE script per point that drives a fresh browser session and saves its stills, run it, then look at the stills: this has to fit in about 40 tool calls. In this order:
1. L04-S05 with an empty save, no `?hook=1`, no reload in between, real clicks from the title, at 390x844: step 1 wrong, `step` to the end, `next`, Retry, right, `skip`, Next, step 2 wrong, Retry, right, Next, and the line shows station 5 done. The right answer can be worked out from the reads on screen. Then only the two wrong rulings at 360x640 and 1280x800. On each ruling: the reads row is whole or fully out of view, the right answer (step 1) or the player's reads (step 2) in view, the button on the screen.
2. L01-S06 (`mark`) wrong at 390x844 and 360x640: nothing cut by the new scroll in `settle()`.
3. L01-S01 (`trace`) with 3 stops only, at 390x844: the sentence reads like "Your route is 4 stops short, and 1 of your 3 stops is out of place.", once, true, and it fits.
4. L04-S05 with a wrong ruling open: 390x844 to 844x390 and back: ruling and button reachable after each turn; then height only, 390x844 to 390x760, after scrolling the board: the scroll stays.
5. L09-S07 card at 360x640 and 390x844: no point cut on any page of More, last page's button reads "Less", Start on the screen.
6. L06-S05, the `ring-place-cause` step: does the replay's first picture, the new node joining between two neighbours, agree with its caption?
Stills to `production/evidence/greybox/`, numbers from 97 on. Fix only what stops or misleads the player on point 1 or 4; the rest in a table with whose file.
Done when: an answer for 1 to 6, `node --check` on changed files, `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-final`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-final/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 40 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-final.md`, and report.
Report in 12 lines or fewer: first line "owner path: pass" or "fail", then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-final.md`.
