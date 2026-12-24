# Brief a-fix-arrows

Goal: where several arrows run between the same two boxes, a reader sees at once which label belongs to which arrow.
Files you own: `systems-metro/game/src/board/`; `tests/b/board.check.mjs`, `tests/b/labels.check.mjs` where a check must follow; `docs/worker-notes/a-fix-arrows.md`; stills in `systems-metro/production/evidence/greybox/` from 320 to 325.
Picture of the fault: `systems-metro/qa/blind-shots/14-s3-sign.png` (card of L01-S03): three parallel arrows 10 px apart, "SYN" on the first, "SYN-ACK" and "ACK" stacked below all three. The card of L01-S06 has the same.

Wanted: parallel links that carry labels stand far enough apart that each label sits on its own arrow, or right beside it and nearer to it than to any other. Arrow heads don't touch each other. Parallel links without labels, single links and return pairs stay as they are where they already read well. The order of the arrows is the order in the data.
First list by script every diagram in `systems-metro/game/content/` (cards and family views with their cases) that has two or more links between one pair of nodes, with their labels; that list is what you look at afterwards. The board has to stay inside its frame at the smallest size the game uses it (360x640, card and play), and in both directions, sideways and down.
Checks: `node tests/b/<file>` for `board`, `labels`, `layout`, `families`, `connect`, `trace`, `pieces`, `mount`. Then pictures of every diagram on your list at 360x640, 390x844 and 1280x800, cards and boards, and of ten other diagrams compared with before (unchanged, or say what moved).
Done when: the list with pass or fail per size, every check file with its result, up to four stills.
Report in 12 lines or fewer: first line "arrows: pass" or "arrows: fail", then the counts, files touched, checks, open issues.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-board`, branch `a/board`. Dev port 4316. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no production build. No `npm` or `npx`, nothing that fetches a package. Run `node --check` on each JavaScript file you change. One simple command at a time, absolute paths. Strings go through `addStrings`, plain words. Comments only for what the code can't show.
Original work: nobody opens the repository named in `data/owner-words.md` or its site. No name, logo or look of a course, publisher or real transit system.
Use Playwright as in `tests/b/` and `tests/journeys/`, or `agent-browser` with session `a-fix-arrows`. One browser at a time. Before a browser run read the first number of `uptime`; above 20, wait with `sleep 100`, at most 3 times, then report. Debug pictures go under `/private/tmp/claude-502/s/987697445908/scratchpad/codex-debug-screenshots/a-fix-arrows/` and are deleted when done. Stop only processes you started, by PID; never `pkill`, `killall` or a kill by name.
No hiding of text, no smaller letters to make things fit, no test weakened. A check that must change because the look changed: change it and say so.
Step cap: after about 90 tool calls stop starting new work, write what is done and what remains, and report.
