# Brief a-concept

Goal: write `systems-metro/design/concept.md`: one concept for Systems Metro, for the owner to confirm. The world (a metro map), the kinds of play and the working title are already chosen; don't offer other worlds.
Files you own: `systems-metro/design/concept.md`. Nothing else.
Read: `node_modules/game-anything/harness/skills/ga-game-design/SKILL.md` and the references it needs for the concept stage (activity-first, hooks); `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/system-design-metro-game/main-prompt.md` sections "1. Owner decisions" to "6. Play"; `docs/plan-a.md` sections 4, 6 and 7; `data/owner-words.md`; `data/cases/lru-evict.json` and its key.
Cover, in plain words and under 180 lines:
1. The title and the premise in one paragraph. The hook in one sentence a player could repeat, one surprising rule, and one big moment a person watching could follow.
2. How the card sits in a station: what is on screen, how it stays part of the station and not a textbook page, and how it hands over to the board. Give a small text layout for 390×844 and one for 1280×800.
3. How the map leads into play and what changes on the map after a station, a line and the whole network.
4. The first two minutes, beat by beat: title, map, station L04-S05, card, the `lru-evict` challenge played by moves on the board, a wrong attempt, its ruling, retry with a new seed, done. Say what the player does with their hands at each beat.
5. What each of the three kinds of play feels like (Diagram Workshop, Request Journey, Build Under Load) with one concrete example each from `data/curriculum.json`.
6. Why someone replays, and what stays quiet (no lives, no timers, no points).
7. The Conductor's role: title, line complete, mascot once the owner's image exists.
8. Risks, each with the design answer. Include: long lists on a phone, 114 names on one map, a card that reads like a lesson, repeated challenges feeling the same.
End with an empty `## Scores` section; another worker fills it.
Plain wording, no sales language, no invented quotes from the owner.
Done when: the file covers all eight points and names nothing from a real transit system or course.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-concept`, branch `a/concept`. Work only in that folder. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commits; no sub-agents; no test suites, journeys or production builds (test once). Run `node --check` on each JavaScript file you changed and `node --test` on your own test files only, printing the last 20 lines. Read files with Read and search with Grep or `rg`; one simple command at a time, absolute paths, no `cd … &&`, loops or `$(…)`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site. Every sentence, diagram, title and list is new work. No name, logo or look of a course, publisher or real transit system. From the previous game take code ideas only: no text, figures, art or names.
Never draw, generate, crop or download a picture. A missing owner image is a plain grey rectangle.

Other work shares this machine: never run `pkill`, `killall` or a kill by process name; stop only a process you started, by PID.
Step cap: after about 40 tool calls stop starting new work, write what is done and what remains to `docs/worker-notes/a-concept.md`, and report.
Report in 12 lines or fewer: done or not, files touched, check results, open issues. Details go to `docs/worker-notes/a-concept.md`.
