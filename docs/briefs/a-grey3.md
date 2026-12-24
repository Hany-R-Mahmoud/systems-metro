# Brief a-grey3

Goal: the build the owner plays at the greybox gate is sound: about two minutes from the title to a result and a retry.
Files you own: `systems-metro/game/styles/{world,card,screens,ui}.css`, `systems-metro/game/src/{main,game}.js`, `src/world/`, `src/card/`, `src/ui/`, `systems-metro/production/evidence/greybox/`, `docs/worker-notes/a-grey3.md`. `src/play/`, `src/board/` and `content/` belong to other leads: note a fault, don't fix it.
Read: `docs/worker-notes/a-grey2.md` (what is done, remaining, how to test), `docs/worker-notes/a-full.md`, `docs/worker-notes/c-cause-play.md` section "Lead A".

Two rounds played station 5 at all sizes. You finish the rest. The built files are committed, so build nothing. Serve the game on your port with an empty save, no `?hook=1` unless a point says so.

1. L04-S01 (`place`) at 360x640, 390x664 and 390x844, wrong once: are the right answers in view, and can a player reading the ruling still tell what was asked, although the question head is hidden by then (`ui.css`, `.is-ruled .sm-place > .sm-play-head`)? If not, bring back the ask in one line and hide only the facts under it.
2. L05-S02 at 390x844 and 360x640 before Run: the cue above Run shows, goes at the end of the board by touch and by keyboard, and a card can still be dragged from the bottom row with a short hold.
3. "See it again" from under the ruling at 390x844: the sheet shrinks to its title, the drawing is whole, `back` ends it, the sheet is back whole, the focus is on the button that plays it again, Tab reaches Retry or Next. Turn 360x640 to 390x844 with a ruling open. The new scroll to the right answer (`play-host.js`, `.sm-mark-trays`) at 390x844 and 1280x800, station 5 wrong: does it leave the board as it should be?
4. Once with reduced motion: the still table, `next`, the ruling. Escape in a replay does nothing.
Stills to `production/evidence/greybox/`, numbers from 60 on.
Another worker sweeps all 114 stations at the same time from another folder; leave that to it. Fix small faults in your files. Everything else: a table, worst first, with whose file.
Done when: 1 to 4 are answered with what you saw, `node --check` passes on changed files and `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-grey3`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-grey3/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 70 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-grey3.md`, and report.
Report in 12 lines or fewer: first line "newcomer check: pass" or "fail" (fail: something stops or misleads a newcomer on the path), then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-grey3.md`.
