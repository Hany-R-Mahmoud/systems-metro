# Brief a-full

Goal: the whole network works now that all 114 stations have content: the map, all 13 line pages, every station card, the line-complete cards and the network-complete card.
Files you own: `systems-metro/game/styles/{world,card,screens,ui}.css`, `systems-metro/game/src/{main,game,save}.js`, `src/world/`, `src/card/`, `src/ui/`, `docs/worker-notes/a-full.md`. `src/play/`, `src/board/` and `content/` belong to other leads: note a fault, don't fix it.
Read: `systems-metro/game/src/save.js` (shape of a save), `docs/worker-notes/a-pics2.md`.

1. Run `node systems-metro/tools/build.mjs` once and serve the game. With one browser script per size (1280x800, 390x844; two sessions side by side), open all 114 station cards and record for each: the card drew, its picture loaded, the diagram drew, Start is on the screen, no console error, no text wider than its box, no sideways scroll. Then press Start on each and record that the first challenge drew with a Run button on the screen. Look yourself at the cards with the longest name, the most rules and the largest diagram, and at every station your script flags.
2. All 13 line pages at both sizes with real progress in the save: none done, some done, all done. Names, small pictures, station states, the last station reachable.
3. Map with a save of: nothing, one line done, twelve done, all done. The suggestion text and the line states are right each time.
4. Line-complete: from a real save in which one station of the line is left, finish that station (`?hook=1` may finish it) for lines 1, 4, 10 and 13. The count of finished lines on the card must include this line. The still `line-end` reads "0 of 13 lines complete" with all nine stations ticked: find out whether that is only the way the still was made or a real fault, and fix it if real.
5. Network-complete: finish the last station of the last open line from a real save. The card comes once, after the line's own card, and not again after a reload.
6. `rush-card` (L13-S01) at 390: in the card's diagram "look up" sits on its arrow head and "miss, save" floats away from its arrow. Say which file places those labels, and how many of the 114 cards have a label that overlaps an arrow head, a box or another label at 390.
Fix the faults in your files. In your notes: a table of faults (station, size, what, whose file), and the counts for 1.
At the end put `game/content/`, `game/sw.js` and `game/art/index.json` back with `git checkout --`.
Done when: 114 of 114 cards and first challenges were opened at both sizes, 2 to 6 are answered, `node --check` passes on changed files and `node --test tests/a/*.test.mjs` passes.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`. Dev port 4315. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.
After each visible change, look at it: serve the page on your port, take screenshots at 1280×800 and 390×844 with `agent-browser` (session `a-full`, run `agent-browser skills get core` first) into `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-full/`, open them with Read, and fix what looks wrong. Close the session and stop your server when done.
Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-full.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-full.md`.
