Done with deferred blockers: 2

# Systems Metro, build report (2026-12-24)

The build is complete as built. Testing by the owner is a later cycle of its own. What nobody checked is listed below.

## What was built
A browser game that teaches system design on a metro map: 13 lines, 120 stations, each a card, a board to try, a ruling with its source, and Retry. Static files, no database, no sign-in, works offline, progress kept on the device with a transfer code. Every line ends with a Build Under Load station. Nothing was published: local commits only.

`vercel.json` at the root allows Git deployments from `main` only and serves `systems-metro/game`. No deploy was tried; before the first one, turn the install step off, because `package.json` points at a local file that is not in Git.

## Owner decisions that shaped the end
| Date | The owner's words | What followed |
|---|---|---|
| 2026-12-24 | "اللي إحنا بنعمله دلوقتي مش عملية بناء، هي المراجعة هي اللي واخدة مننا وقت كتير وبتستهلك كتير على الفاضي ... نوقف المراجعات الكتير اللي مش محتاجينها ديت ونكمل عملية البناء الأول" | Repeated reviews stopped. Checks by script, one look at `frozen-2`, the four agent reviews not run again |
| 2026-12-24 | "إحنا عايزين نخلّص البناء نفسه دلوقتي ونشوف اللعبة ناقصها إيه من ناحية البناء. الtesting بعد كده هيدخل cycle تانية، فأنا عايز أفصل ده عن ده، عشان إحنا ضيّعنا وقت كتير أوي في الtesting من غير ما ننجز حاجة فعلية." | The feedback gate is deferred, not answered: no grades, no retest. One round to complete the build |
| 2026-12-24 | "ضيف الكلمة" | The title says "how software systems work" |
| 2026-12-24 | "اشتغلت" | The finger drag worked on the owner's phone (model not given) |

Gates: concept, style and greybox passed. Feedback deferred.

## Changed in the last round (after `frozen-2`), lead A
1. `L01-S09`: the card's link label is "IP?" and no longer lies on another arrow.
2. `L01-S08` on a phone: the third box clears the card tray at the start (2 px under it for one moment while cards are placed).
3. A failed build on a phone opens with its failed rows in sight, Cost row included.
4. A setting shows "600" and is read "set to 600", not "×600" and "600 copies": ten settings in eight stations' task families.
5. Tasks with five or more dials stand in two columns after Run on a phone, so all right answers show without a swipe.
6. The title line: "A metro map of how systems work." is now "A metro map of how software systems work."
7. After a wrong dial answer the rules of the wrong dials come first, where the task family names a rule for each dial (only `percentile-read` does).

Lead D: 13 cards shortened so three points show, and the percentile dials name their rules, so `L10-S02` opens with the right one. Lead C: on building stations the first rule shown names what failed (`L13-S07` among them); `tests/c/rules-by-check.mjs` lists each check beside its rule.

## Checks
| Check | Build | Result |
|---|---|---|
| Unit tests `tests/a` | last merge of lead A (`5eda51f`) | 63 of 63 |
| Lead B's check files `tests/b` | same | 22 of 22, among them every card label, and the phone sweep: 416 upright looks, 0 faults |
| Phone sweep, turned | same | 64 looks, 0 faults |
| Card points, `tests/a/card-points.mjs` | same | 120 cards at 390x844, none under three |
| Failed rows in sight, `tests/a/failed-build.mjs` | same | 20 building stations at two phone sizes, 0 faults |
| Content check `tests/d`, lines 1, 2, 3, 5, 8, 9, 10, 11, 12 | same | pass |
| Lead C's checks: ruling lines, building families, readouts | same | 1259 lines, 104724 readouts, 0 faults |
| Building board on five sizes, `tests/c/build-template.check.mjs` | same | 970 screens; 3 faults, all one cause (a setting of 1 drawn over a link's name). Fixed after this run in one line of `src/board/board.js`; the two families it touched and `tests/b/board` rerun, 0 faults |
| Journeys | same | 11 of 11 |
| Dispatcher's final pass | `frozen-2` | 8 pass (`launch`, `restart`, `feel`, `onboarding`, `readability`, `copy`, `assets`, `dominance`); 5 off; 13 fail as accepted limits; `firstlook`, `blind`, `spec` hold results for `frozen-1` only |
| Every line ends with Build Under Load (R3) | `frozen-2` | 13 of 13 lines |
| One look by a worker | `frozen-2` | nothing stops play |
| Newcomer playtest `blind`, by an agent | `frozen-1` | pass |
| First look `firstlook`, by an agent | `frozen-1` | fail: 2 of 5 answers, compared word by word |
| Contract review `review`, by an agent | `frozen-1` | fail: R3 only, built since; 16 built, 7 not judged |
| Art review `art-review`, by an agent | `frozen-1` | fail: 1.9 of 5 |

The 13 accepted limits of the tool are in `docs/verify-limits.md`. The owner has not ruled on five of them: `i18n`, `world`, `art`, `ux`, `spec`.

## Known and left
None of these stops play.
1. At 360x640 many cards show two points before "More", not three. Last count, on an older content: 75 of 114. At 390x844 all 120 show three.
2. After Run on a small or turned phone, ten "why" steps with dials keep the replay's last line in sight, so the numbers set are a swipe below. So is the ticked number of a right answer on `L10-S07` at 360x640. Showing the numbers would hide that line.
3. `L01-S08` on a phone: 2 px of the third box under the tray for one moment while cards are placed.
4. `L08-S10`: when too few nodes can be lost, the rule shown (K817) says how many must agree, not what failed. Lead C left it as it is.
5. Pictures, the owner's own: drawing faults in `line-13`, `line-end`, `rush-hour`, `line-banner-09`, `-11`, `-13`; small drawings in `station-L13-S01`, `station-L07-S02`, `station-L07-S03`, `station-L09-S01`, `play-journey`, `empty`; `play-workshop` and `play-journey` have blue or green rails on lines of other colours.

## Nobody checked
- Any person playing it, apart from the owner's one drag. No newcomer, no learner.
- Whether playing it teaches system design.
- Safari and Firefox, and a real phone's own browser bars.
- A screen reader. Names and order were checked by script only.
- Motion on video; the install prompt on a phone.
- The changes after `frozen-2` by eye: scripts only, on the owner's instruction.

## Deferred blockers
| # | Blocker | Evidence | Unlock |
|---|---|---|---|
| D-1, batch 3 | CLOSED 2026-12-24: the owner sent the six station pictures. Not looked at on a screen | Six PNG in `assets/owner/`, six WebP 512x512 in `systems-metro/game/art/`, commit `f47240c`, tag `build-complete-2` | - |
| D-2 | Feedback gate: the owner's opinion and four grades | Deferred by the owner's words above | The testing cycle |

## Prompt findings
After the run the dispatcher corrected the package for findings 1, 2, 8, 9 and 10 and folded findings 3 and 4 into its contract (section 10). Findings 5, 6 and part of 7 (K8 has no boundary note) are listed in the package's `data/README.md` as known and not corrected.

1. D3 and U4 end every line with Build Under Load; C3 and `data/curriculum.json` do so on 7 of 13 lines. Settled by the owner, amendment 12.
2. `data/knowledge-rules.json`: rule kinds `procedure`, `formula` and `model` are not in the Game-Anything schema, and the model source's `url` is relative. Built with `skill` and `design/model.md`.
3. Contract section 4 gives one answer per template; the gold keys hold several facts, and `build` has many right answers. Settled in amendment 2.
4. `generate(seed)` could not be told the step's tag. Settled in amendment 2.
5. `availability` keys hold up to 18 decimals, which no player can set. The dial asks for 4 places.
6. K1 to K4 don't say what a write-through read does on a miss. No gold case has one.
7. K7 is marked exact, which holds only when parts fail independently. K11 leaves out the cache lookup time on a miss. The cards say so.
8. K2, K3 and K4 stay close to their source's wording, and K6 names a product. Players read a reworded text (amendment 10); the package still needs the correction.
9. `data/curriculum.json`: the goals of `L04-S02`, `L06-S09` and `L13-S05` promise something else than the stations teach.
10. The image table in `visual-assets-prompt.md` has a column Shape where the tool expects Size.

## Rounds per spec
| Spec | Rounds |
|---|---|
| A0 concept | 3 build, 3 scoring |
| A1 map, A2 cards and rulings, A3 save and offline | 1 each, then one fix round after the agent reviews and this last round |
| B, C, D | `docs/progress-b.md`, `docs/progress-c.md`, `docs/progress-d.md`, section Rounds |

Progress files: `PROGRESS.md` (dispatcher), `docs/progress-a.md` to `docs/progress-d.md`.
