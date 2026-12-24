# Brief a-grey2

Goal: the build the owner plays at the greybox gate is sound: about two minutes from the title to a result and a retry.
Files you own: `systems-metro/game/styles/{world,card,screens,ui}.css`, `systems-metro/game/src/{main,game}.js`, `src/world/`, `src/card/`, `src/ui/`, `systems-metro/production/evidence/greybox/`, `docs/worker-notes/a-grey2.md`. `src/play/`, `src/board/` and `content/` belong to other leads: note a fault, don't fix it.
Read: `docs/worker-notes/a-grey.md` (first round: what is done, faults, remaining), `docs/worker-notes/a-full.md`, `docs/worker-notes/c-cause-play.md` section "Lead A".

The first round played station 5 at 390x844 and 1280x800 and stopped at the call cap. You finish it. The built files are committed, so build nothing. Serve the game on your port with an empty save, no `?hook=1`, unless a point says so.

1. First a fix. Round one hid the station pictures on cards on short phones (`card.css`, `(max-width: 799px) and (max-height: 700px)`). A normal phone in its browser is that short: 390x664 is common. The owner cares about the pictures, so they stay: show the station's own picture small (about 56 px) where it costs the rule's text no line, such as at the right end of the title row, and hide only the second (`play-…`) picture. In the ruling on those phones the Conductor may stay hidden. At 360x640 and 390x664: at least three lines of the rule before More, the diagram whole, Start on the screen; look at station 5, L04-S02 (journey), L04-S09 and L13-S01 (build), and the longest title.
2. 390x664 and 360x640: the whole path, title to station 5 done, both steps wrong and right, back on the line. The replay drawing whole on every picture, the ruling's own sentences readable, the right answer in view.
3. L04-S01 (`place`) on both phones, wrong once: the right answers in view, and can a player reading the ruling still tell what was asked, although the question head is hidden by then (`ui.css`, `.is-ruled .sm-place > .sm-play-head`)? If not, bring back the ask in one line and hide only the facts under it.
4. L05-S02 on a phone before Run: the cue above Run shows, goes at the end of the board by touch and by keyboard, and a card can still be dragged from the bottom row.
5. "See it again" from under the ruling at 360x640 and 390x844: the sheet shrinks to its title, the drawing is whole, `back` ends it, the sheet is back whole, the focus is on the button that plays it again, Tab reaches Retry or Next. Keyboard only once through a whole step at 360x640. Turn 360x640 to 390x844 with a ruling open.
6. Once with reduced motion: the still table, `next`, the ruling. Escape in a replay does nothing.
Stills of the screens 2 to 5 to `production/evidence/greybox/`, numbers from 40 on, and retake 19 (card at 360).
Another worker sweeps all 114 stations at the same time from another folder; leave that to it. Fix small faults in your files. Everything else: a table, worst first, with whose file.
Done when: 1 to 6 are answered with what you saw, `node --check` passes on changed files and `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-grey2`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-grey2/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 90 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-grey2.md`, and report.
Report in 12 lines or fewer: first line "newcomer check: pass" or "fail" (fail: something stops or misleads a newcomer on the path), then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-grey2.md`.
