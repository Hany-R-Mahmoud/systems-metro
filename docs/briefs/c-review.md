# c-review

Read-only review of the Build Under Load content. You haven't seen this build. About 35 tool calls.

Worktree: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro/.worktrees/c-sim`.
Read: `data/contract.md` sections 3.1, 3.2, 6 and 9; `docs/model-extensions.md`; `content/knowledge/L13.json`; `data/knowledge-rules.json` (K7 to K12); the 14 stations `content/lines/L03|L04|L05|L06|L07|L09/*-S09.json` and `content/lines/L13/*.json`; the 14 `content/families/rush-*/family.json`; and the station entries in `data/curriculum.json`. Open cases only to settle a doubt.

Part 1, facts. For every rule and card sentence: is it true as engineering, at the simplified level it claims? Does it agree with the model's formula? Is the boundary said? Check three things per rule: the normal case, the boundary, the tempting mistake. A sentence that a working engineer would call wrong or misleading is a finding. For K1302, K1305, K1309, K1311, K1313, K1314 and K1318, confirm the general claim against one primary source each (a standard, official product documentation, a well-known paper), found with web search, and name it with its heading. Put no private or project names in a query.
Part 2, teaching. Does each family's screen (facts, parts, stats, checks, fail sentences) give the player every number needed to work out the answer? Does a fail sentence give the answer away or say something the check doesn't mean?  For every fail sentence, check against `docs/model-extensions.md` that `{actual}` and `{limit}` are the right way round (one was swapped and is fixed). Is any station the same puzzle as another?
Part 3, originality and language. Any sentence copied or closely reworded from a source or a well-known course; any product, course or transit-system name; em dashes, slogans, unclear short forms.

Nobody opens the repository named in `data/owner-words.md` or its site, or any `_writer/` folder.
Write `docs/worker-notes/c-review.md`: one line per finding: severity (high, medium, low), file and field, what is wrong, the corrected text. Then a table of the seven sources. No edits to other files, no commits, no sub-agents.
Report in 12 lines or fewer: counts by severity, each high finding, and whether the originality part is clean.
