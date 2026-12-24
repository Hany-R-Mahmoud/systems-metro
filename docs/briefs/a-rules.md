# Brief a-rules

Goal: a domain reviewer who built none of this says whether the rules that decide this game are applied as written.
Files you own: `docs/worker-notes/a-rules.md`. Change nothing else; a fault goes in the notes with the file, the case and the fix you suggest.
Build under review: `/private/tmp/claude-502/s/987697445908/scratchpad/a-rules/build` (an export of `main` 73ee29e). Take every rule, case and solver from there, not from the worktree. Your scripts go in `/private/tmp/claude-502/s/987697445908/scratchpad/a-rules/work`.
Read: `data/contract.md` sections 3.1, 3.3, 3.4 and 6, `systems-metro/design/knowledge.json`, `data/knowledge-rules.json`, `data/expected/`, `docs/contract-amendments.md` (the last three). Method: `node_modules/game-anything/harness/skills/ga-domain/references/verification.md`.

1. K1 to K12 (`content/knowledge/gold.json` and `L04.json`, families `cache-aside`, `ttl-fresh`, `lru-evict`, `availability`, `rush-hour`). For each rule work out by hand, from the statement alone, before you run anything: an ordinary case, one at the boundary or exception, and the answer the misconception gives. Then run the build's own solver and judge on the same cases: the right answer is accepted, the misconception's answer is refused, and the numbers match yours. Build your own cases; don't copy those in `cases.json`.
2. K2, K3, K4 and K6 were reworded for the player: does each reworded sentence mean the same as `data/knowledge-rules.json`, and is it still true?
3. In a copy, change one deciding rule each in `lru-evict` (first in, first out) and `ttl-fresh` (age may pass the lifetime), and replay the same seed and answer: the ruling must change. Name the seed and both results.
4. Two families from each of the 13 lines, chosen by you among those with a `solve.js` or `judge` of their own, not from point 1: one case worked by hand from the rule's statement, then run: right answer accepted, misconception's answer refused.
5. The `boundary` of K1 to K12: is any rule marked exact that is simplified, or the note untrue?
6. All 190 families: the first 20 seeds deal a case, its right answer is accepted, an empty answer is not. One script.
Done when: the notes hold a table for points 1 and 4 (rule or family, case, your answer, the build's answer, pass or fail), answers for 2, 3, 5 and 6, and the revision `73ee29e`.

Your setup: worktree `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/a-shell-core`, branch `a/core`; another worker edits style files there at the same time. Never touch the `main` checkout two levels up, or another worktree.
Rules: no git commands that change anything; no sub-agents; no browser; no test suites or production builds. No `npm` or `npx` command. Plain `node` and `python3` scripts only. Read files with Read and search with Grep or `rg`.
Original work (contract section 9): nobody opens the repository named in `data/owner-words.md` or its site.
Step cap: after about 60 tool calls stop starting new work, write what is done and what remains to the notes, and report.
Report in 12 lines or fewer: first line "rules: pass" or "rules: fail", then the points, each fault with its file, open issues. Details go to the notes.
