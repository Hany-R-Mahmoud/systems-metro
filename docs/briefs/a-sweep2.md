# Brief a-sweep2

Goal: all 114 stations open and start on the build the owner is about to play. You change nothing but your notes.
Files you own: `docs/worker-notes/a-sweep2.md`.
Read: `docs/worker-notes/a-full.md` and `docs/worker-notes/a-sweep.md` (how the last sweep was scripted, and its flags that are not faults).

The first sweep failed on two shell faults, now fixed: at 360x640 the rule text on the cards was cut on all 114, and after about 25 stations the address froze. Your scripts from that round are in `/private/tmp/claude-502/s/987697445908/scratchpad/a-sweep/` (`sweep.mjs`, `history.mjs`); use them.
The game is served, read only, at `http://127.0.0.1:24724/game/index.html`: start no server and stop none. Build nothing. Open fresh browser sessions, because the service worker keeps old styles.
1. All 114 cards at 360x640 and at 390x664, side by side: points cut 0 (before and after More), at least three lines of the rule showing, the station's picture loaded and seen, diagram whole, Start on the screen, no wide text, no sideways scroll. Then 390x844 and 1280x800, cards only: nothing changed for the worse.
2. `history.mjs` with 20 and 60 cards, then the real way: 60 moves by Next or by opening cards, then Map, then the browser's Back, then Forward. The address always names the screen shown, and no press is swallowed.
3. Console errors and failed requests.
Done when: counts per size for 1, yes or no for each move in 2, and a table of faults if any.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-sweep2`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-sweep2/`, open them with Read, and fix what looks wrong. Close your sessions when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 35 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-sweep2.md`, and report.
Report in 12 lines or fewer: first line "sweep: pass" or "fail", then done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-sweep2.md`.
