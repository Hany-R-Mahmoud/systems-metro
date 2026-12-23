# Brief a-clean

Goal: the shell without its scaffolding, and line 4 played from its first station to its line-complete card by hand.
Files you own: `systems-metro/game/src/` except `board/`, `play/`, `icons/`; `systems-metro/game/styles/`; `systems-metro/game/i18n/en.json`; `tests/a/`. Lead B's worker is changing the templates' layout right now: judge no template layout, change nothing in `src/play/` or `src/board/`.
Read: `docs/worker-notes/a-polish.md`, `src/ui/play-host.js`, `src/ui/stub-play.js`.

1. All eight templates exist, so remove `ui/stub-play.js`, its strings, styles and branches. A template that can't be loaded shows the plain notice that is there already. Remove the "Not judged yet" path if nothing else can reach it.
2. Remove the `_dev*.html` pages of lead A's folders (`src/card/`, `src/world/`, `src/ui/`) and the files only they use, and strings in `en.json` that no code asks for. Keep `src/sim/_dev/` and anything of leads B and C.
3. The ruling on a phone: when its text is longer than the sheet, show that there is more (a fade or a cut line at the bottom edge that goes when the end is reached), with Retry or Next always in view below the text, not scrolled away.
4. Play line 4 from the title at 390x844 with the committed content and no `?hook=1`: all nine stations in order, by clicks and keys as a player would, at least three with a wrong answer first and one entirely by keyboard. Then the line-complete card, the map with line 4 done, a reload, and a finished station once more (it must deal a case at level 1). Then stations 1, 5 and 9 at 1280x800.
   `lru-evict` and `evict-compare` still lack a field for their replay: the console warning about it is known, and the ruling must still show.
5. List what you found in line 4 in your notes, one line each: station, what happened, whose file (A shell, B template, C build board, D content). Fix what is the shell's.
Done when: items 1 to 3 are in, all nine stations can be finished, and the list is written.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-clean`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-clean/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-clean.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-clean.md`.
