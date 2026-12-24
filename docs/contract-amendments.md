# Contract amendments

These amend `data/contract.md`. Where they differ, this file wins. Only the dispatcher edits it.

## Amendment 1, 2026-12-23, before the leads started

1. **Worktrees.** Each lead works in `<build>/.worktrees/<lead>` on its branch: `a-shell` on `lead/a-shell`, `b-board` on `lead/b-board`, `c-sim` on `lead/c-sim`, `d-content` on `lead/d-content`. `<build>` is `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/systems-metro`, the `main` checkout. Leads and workers never edit files in the `main` checkout.
2. **Worker worktrees.** A parallel worker gets `<build>/.worktrees/<lead>-<worker id>` on branch `<lead letter>/<worker id>`, cut from the lead's branch. Each worktree gets four links to the shared installs: `node_modules`, `.claude`, `.agents`, `.codebuddy`, each made with `ln -s ../../<name> <worktree>/<name>`. Remove a worker's worktree with `git worktree remove` once its work is merged.
3. **Progress files.** Root `PROGRESS.md` and `REPORT.md` belong to the dispatcher. Wherever the lead playbook says `PROGRESS.md`, a lead uses `docs/progress-<a|b|c|d>.md` in the same shape, with the `Workflow:` line first under `## Executor notes`. Plans are `docs/plan-<lead>.md`; red-team notes are `docs/red-team-<lead>.md`; briefs are `docs/briefs/<lead>-<id>.md`; worker notes are `docs/worker-notes/<lead>-<id>.md`.
4. **Effort.** Leads run at effort high (owner's choice, 2026-12-23). Workers run with `model: "sonnet"` and `effort: "high"`.
5. **Verification.** Leads and their workers run typechecks and the unit checks of their own files only. `ga verify`, journeys and the production build run once, on `main`, started by the dispatcher.
6. **Game scaffold.** Lead A runs `ga init --adopt` and asks for a merge as soon as the scaffold, the folder skeleton and the colour tokens exist. Until that merge reaches them, leads B and C build their modules in the folders the contract gives them and check them with a plain test page they own under `game/src/play/_dev/` or `game/src/sim/_dev/`, removed before their last merge.

## Amendment 2, 2026-12-23, after the leads' first notes

All four leads found the same gap: an answer key can hold several facts, a template returns one answer, and some challenges have many right answers. One rule replaces the four proposals.

1. **Template interface.** `docs/template-views.md` (lead B) is the authority for `mount`, its return value, the `view` binding language and the answer shapes. It replaces the `mount` signature in contract section 4.
2. **One way to judge.** The shell judges every attempt by calling `judge` from `game/src/play/answer.js` (lead B). It replaces "compares `answer` with `solve(c)`" in contract sections 4 and 7. `judge` decides in this order:
   1. If the family's `solve.js` exports `judge(c, answer)`, its result is used. It returns at least `{ correct }` and may add what the ruling shows. Use it only where the right answers can't be listed, such as `build`.
   2. Otherwise the answer is right if it equals `view.expect` (default `$solved.answer`) or any entry of the optional export `accepts(c)`, a list of other right answers in the template's shape.
3. **Family exports.** Required: `solve(c)` and `generate(seed, tag)`. `tag` is optional; when given, the case has that tag. Optional: `accepts(c)` and `judge(c, answer)`. `play(c)`, `target(c)` and a `judge` outside the family are not part of the contract.
4. **Keys.** `solve(c)` returns the `expected.json` entry of the case without its `id`. For a new family the entry has `answer` in the template's shape, plus `rule` or `rules` and any detail a ruling shows. The gold keys keep their shape; their `view.expect` maps them, as the examples in `docs/template-views.md` do.
5. **What a template draws** comes from the case through `view`. A case may carry a `board` object for this; `view` binds to it.
6. **Shared code in content.** A folder in `/content/families/` whose name starts with `_` is not a family. Loaders skip it. `rush-*` families import the model from `/content/families/_model/model.js`, and their `solve.js` exports `judge` from it.
7. **Ownership.** Lead C writes every `rush-*` family and the whole of stations L03-S09, L04-S09, L05-S09, L06-S09, L07-S09, L09-S09 and L13-S01 to L13-S08, cards included. This replaces "you write the cards of those stations" in lead D's brief. Rule ids K1301 to K1319 are lead C's model rules.
8. **Model extensions.** `docs/model-extensions.md` (lead C) becomes part of contract section 6 when lead C reports that its red-team findings are applied.
9. **Checks.** Unit checks live in `/tests/<a|b|c|d>/` at the build root, outside the game folder, so they are never shipped. Checks now beside modules move there before each lead's last merge. With no TypeScript in the build, the typecheck is `node --check` and unit checks run with `node --test`.
10. **Schema notes (lead A's findings).** `design/knowledge.json` uses the rule kinds the Game-Anything schema allows (`skill`, `fact`); content files keep `procedure`, `formula` and `model`. The model source points at `design/model.md`.

## Amendment 3, 2026-12-23, lead A's three needs

1. **First case of a step.** A step in a station file may carry an optional `first`: the id of the case in that family's `cases.json` to play first. Without it the first case in the file plays first. Whoever writes the station sets it when the file's first case is a poor opener. L04-S05 carries `"first": "lru-02"`.
2. **A passing build for every `build` family.** Each `build` family's `solve.js` also exports `accepts(c)`: a list with at least one build that passes `judge(c, answer)`. Judging still goes through the family's `judge`; `accepts` is there so the test hook and the journeys can finish a build station. Lead C's unit checks prove every entry passes.
3. **Generated game content.** `node systems-metro/tools/build.mjs` (lead A) writes `systems-metro/game/content/` and `systems-metro/game/sw.js`. Only the dispatcher commits these two paths, on `main`, after a merge that changes `/content/` or the tool itself. Leads run the tool freely but never commit its output; no lead branch tracks those paths. The tool is deterministic: the same input gives byte-equal output, with no dates or random values, so a second run changes nothing. This starts when the tool reaches `main`.

## Amendment 4, 2026-12-23, after the owner's concept verdict

The owner approved the concept at `9582754` with the words "اعتمد الثلاثة": the title "Systems Metro" is final, the card is the station's sign and its diagram becomes the board, and some stations get a second step that asks the player to cause an outcome. `systems-metro/design/concept.md` (lead A) is the reference for how these look and feel.

1. **Cause steps.** A station may have a second step that gives an outcome and asks the player to cause it. It is an ordinary entry in the station's `steps`, after the call step, with `"required": true`.
   1. Only where the rule has something the player can change to move the outcome: eviction, expiry, limits, counts, timeouts and the like. Stations about a plain fact, a name or a fixed order keep one step. `build` stations keep one step.
   2. Several answers can be right, so the family's `solve.js` exports `judge(c, answer)`, and `accepts(c)` with at least one right answer.
   3. The goal must fail for the tempting wrong belief: a player who holds it cannot pass. A setting pushed to its largest or smallest allowed value must not always pass either; where it would, the case adds a second limit that makes it fail.
   4. Oracle: the Python oracle judges too. It reads cases with answers and prints right or wrong for each. The check tool compares it with `judge` on every `accepts(c)` entry, on the answer the tempting belief gives, and on the extreme settings.
   5. A cause step for a gold family is a family of its own, named `<family>-cause`, so the gold files stay byte-equal to `data/`. For other families lead D chooses a family of its own or a `tag` inside the same family.
2. **Replay after Run.** A family's `solve.js` may export `replay(c, answer)`: a list of frames `{ at, holds, note }` (position in the strip, what is held after it, one short line). The template plays them after Run and before the ruling, with Step and Skip, and shows a still table when reduced motion is on. The shell shows the ruling only when the template says the replay has ended. Lead B fixes the exact frame fields, the template input for a cause step (a tray or row of slots for the player's own entries) and the replay-ended signal in the next version of `docs/template-views.md`; that file stays the authority. A family without `replay` goes straight to the ruling.
3. **Harder cases on a revisit.** `generate(seed, tag, level)` takes an optional `level`: 0 or missing for a retry, 1 when the player reopens a finished station. At level 1 the case is harder than the station's first case: a limit changes as well as the values, and for `build` families one target is tighter or the load is higher. A family that has nothing to tighten may ignore `level`. The shell passes it.
4. **Card into board.** The card draws its diagram with `mountBoard` and `interactive: false`; on Start the same diagram becomes the play board. Leads A and B agree the hand-over in `docs/template-views.md`.
5. **Scope note.** Lead D lists the stations that get a cause step in `docs/plan-d.md` and reports the count. Cause steps come after a line's call steps pass review, never before.

## Amendment 5, 2026-12-23, second image batch

The owner found the first 19 images too few and shown in too few places, and chose a second batch of 154 images ("الكبيرة 154 صورة"). The prompts and the full file list are in the package: `visual-assets-prompt-2.md`, beside `visual-assets-prompt.md`. Lead A wires them; no other lead has work from this amendment.

| Files | Count | Shown |
|---|---|---|
| `station-L<nn>-S<nn>` | 114 | On the station's sign (the card) and beside the station's name in the line's station list |
| `line-banner-<nn>` | 13 | A 3:1 strip at the top of the line's page |
| `line-end-<nn>` | 13 | The line complete card of that line |
| `conductor-wave`, `-point`, `-cheer`, `-oops`, `-think`, `-rest` | 6 | Welcome; how-to panels; ruling when right; ruling when wrong; empty and loading states; offline screen and install prompt |
| `play-workshop`, `play-journey` | 2 | Opening card of a Diagram Workshop or Request Journey challenge |
| `howto-1`, `howto-2`, `howto-3` | 3 | Three how-to-play panels on the first visit, reachable again from the menu |
| `network-complete` | 1 | Card shown when all thirteen lines are finished |
| `offline`, `empty` | 2 | First open without a connection; empty states |

1. **Missing pictures never show a grey shape here.** A batch 2 picture that has not arrived leaves no slot at all, and the screen lays out as if the slot did not exist. Fallbacks: `line-end-<nn>` falls back to `line-end`; `play-workshop` and `play-journey` fall back to the line's picture. Grey shapes stay only for the first 19. Batch 2 is never a blocker for a gate or for the full verification.
2. **Where pictures may not go.** Nothing sits behind the work board, and nothing is drawn over a picture. The Conductor appears beside a ruling only after the replay has ended, never during an attempt, and never gives a hint.
3. **Sizes.** The dispatcher converts and commits: station pictures 512×512, poses 768×768, cards 1200×900, banners cropped from the middle to 1536×512, all WebP in `systems-metro/game/art/` under the same names. Originals go to `assets/owner/`. The dispatcher then runs the build tool, which writes the picture list.
4. **Words for pictures.** Every picture here is decoration: empty `alt`. The station's name and the ruling's words carry the meaning.
5. **Offline.** The first 19 pictures, the poses and the how-to panels are saved at install. Station pictures, banners and line-end cards are saved when their line is first opened, so the install stays small.
6. **Data-driven.** Pictures are found by file name from the picture list; a station's picture is `station-<station id>`. No station file names a picture.

## Amendment 6, 2026-12-23, lines 11 and 12 move to lead C, and names for controls

1. **Ownership.** Lead C owns content lines L11 and L12 whole: rules, cards, families, oracles, the answer files in `tests/d/answers/`, both reviews and one fix round. Lead D's briefs, source rules and check tool apply unchanged; lead D's extra points are in `docs/briefs/c-lines.md`. Lead D keeps L09 and L10.
2. **Cause steps stay with lead D.** The cause steps of `L11-S02`, `L11-S03` and `L12-S08` are lead D's and come last, after lead C's call steps for those stations are on `main`.
3. **Names for controls.** Every control a player can use carries `data-ga-action`. Lead B adds it in its templates and on the board, with a check that plays all seven templates by those names only. Lead C adds it to the controls in `play/build/`. Lead A keeps it on the shell's controls.
4. **Replay field.** A family that exports `replay(c, answer)` also has the `replay` field in its `view`, as `docs/template-views.md` gives it. A family with the export and without the field is a failure in the view check.

## Amendment 7, 2026-12-23, three cause steps move to lead C, and two source rulings

1. **Cause steps of lines 11 and 12.** The cause steps of `L11-S02`, `L11-S03` and `L12-S08` move from lead D to lead C, replacing point 2 of amendment 6. Lead C builds them with lead D's pattern: `docs/plan-d.md` section 8, lead D's cause-step briefs and its check tool, unchanged. Lead D keeps every other cause step.
2. **Standards from their own body are allowed sources.** A specification published by the standards body that owns it counts with "RFCs and W3C or WHATWG standards" in `docs/plan-d.md`. OpenID Connect Core from the OpenID Foundation is allowed.
3. **A reference page that restates a standard is not a source for the standard's rule.** Where a rule cites such a page (MDN's `Set-Cookie` page in `content/knowledge/L11.json`), a worker opens and reads the standard itself (RFC 6265 or its current revision) and the rule cites that, with a section heading that exists there. If the standard does not say it, the rule is rewritten to what it does say.

## Amendment 8, 2026-12-24, a ruling note in every call step

Owner decision, 2026-12-24: the 149 call steps showed the same ruling text for a right and a wrong answer. They get the smaller version: one shared sentence per type of step.

1. **What a wrong answer gets.** `judge` in every call-step family returns `notes` for a wrong answer: one short sentence, shared by all steps of that type, that says what went wrong and not why, such as '2 of 6 are in the wrong group.' There are 7 types. The numbers in the sentence come from the player's answer and the accepted answers of that case, by code.
2. **What it must not do.** It never names the right answer, a right position or a right value, and it never says which items are wrong. A right answer gets no such note. No accepted answer, rule text or card changes for this.
3. **One writer.** Lead D writes the shared sentences and applies them to all 149 families, the 29 of lines 11 and 12 included. In lead C's families lead D touches only what `judge` returns as `notes`, and runs the checks of lines 11 and 12 after it; `gold.json` stays identical to the answer key.
4. **Check.** The notes test in `tests/d/check.mjs` covers call steps too: every wrong answer of the written cases and the tempting and extreme answers of the generated ones get a note that is true for that answer; a right answer gets none; no note contains an accepted value of its case.
5. **The fuller version**, a hand-written reason per step, is not built. The owner may ask for it at the feedback gate.
6. **Where it lives (replaces the family edits of points 1 and 3).** No call-step family exports `judge`; one default judge in `systems-metro/game/src/play/answer.js` compares the answer for all of them. So the note is added there, once: a new pure file `systems-metro/game/src/play/notes.js` holds the 7 sentences and the counting, and the default judge adds `notes` to a wrong result. Families with their own `judge` (cause steps, rush hours) are untouched, and no family file changes. For this one job lead D may edit those two files in lead B's folder and nothing else there; lead D runs lead B's checks that cover `answer.js` and they must pass unchanged. With several accepted answers, the one closest to the player's answer is counted against. For a dial, 'too high' or 'too low' is allowed: it gives a direction, not a value.

## Amendment 9, 2026-12-24, a retry stays near the size of the first try

Dispatcher decision under the owner's instruction to keep going to completion ("أوكي كمّل باستمرار لغاية ما تحقق كل حاجة ويبقى وصلنا لcomplete execution."). Found by lead A on the owner's gate path: after a wrong answer, Retry could give a case more than twice as long without saying so. Lead D measured all 149 call steps with 300 player seeds each: after its own fixes to three families, 29 steps (20 of lead D's, 9 of lead C's) can still give a retry over 1.5 times the first try, because their first try is itself drawn at random.

1. **The rule.** On a retry of a step, the picker draws up to 12 candidate cases and keeps the one nearest in size to the first try of that step in this sitting. Size is counted as lead D counted it: what is on the screen plus the entries in the right answer.
2. **What does not change.** The first try of every step; the harder level used when a finished station is replayed; every written case and every accepted answer; the same seed still gives the same cases (no clock, no `Math.random`). A retry is still a new case, not the same one again, where the family has more than one.
3. **Who.** The picker is lead A's (`systems-metro/game/src/seq/pick.js`, called from `systems-metro/game/src/game.js`). Lead A is on the gate work, so for this one job lead D may edit those two files and nothing else in lead A's folders. Lead A's `tests/a/pick.test.mjs` and `tests/a/game.test.mjs` must pass with no existing assertion changed; a new test for the rule goes in `tests/d/`. Lead A reads the diff before the merge.
4. **Check.** Lead D reruns its measure on all 149 call steps: the count of steps whose retry can exceed 1.5 times the first try, before and after, goes in the note, with the names of those left and why.

## Amendment 10, 2026-12-24, players read reworded statements of four gold rules

Dispatcher decision under the owner's instruction to keep going to completion; the owner is told. Lead D's originality review of line 4 (`docs/reviews/originality-L04.md`) found the statements of gold rules K2, K3 and K4 close to the wording of their sources (K3 and K4 share seven words in a row with them) and a product name in K6, a rule that is not about that product. Players read those sentences, and the game is made to be shared.

1. **What changes.** Only the sentence a player reads for K2, K3, K4 and K6: the replacement wording from the review. For K6 only its last sentence. No id, source, number, kind, boundary or answer changes.
2. **What does not change.** The package's `data/` and the build's `content/knowledge/gold.json`: `gold.json` stays byte-equal to `data/knowledge-rules.json`. The package itself is corrected after the run.
3. **How.** `content/knowledge/L04.json` holds a full copy of each of the four rules with `statement` changed and `"rewords": "gold.json"` added. One new line in `systems-metro/tools/build-content.mjs`, in the loop over a file's rules, lets the build keep that copy and skip the gold one: `else if (name === 'gold.json' && rules.get(rule.id)?.rewords) continue;`. A repeated rule id without `rewords` stays an error. For this one job lead D may add that one line to the build tool and nothing else there.
4. **Check.** `tests/d/check.mjs` requires that a rule marked `rewords` differs from its gold rule in `statement` only (widened by amendment 11). Lead D's note states: the count of rules read through the game's loader, which statements differ from the build before, that `gold.json` is byte-equal to the answer key in `content/` and in the built game, and that lead C's `tests/c/check_stations.py` passes.

## Amendment 11, 2026-12-24, gold rules say what they leave out

Dispatcher decision under the owner's instruction to keep going to completion; the owner is told. The rule check on `main` `73ee29e` (`docs/worker-notes/a-rules.md`, by a worker who built none of it) passed every answer and found that some gold rules claim more than is true. The game is made to teach, so a rule a player reads must be true as written.

1. **Marked exact, but true only under a condition.** K3 ('The next read is a miss' is false when a slow reader puts the old value back after the delete, which the game itself teaches in K412), K4 ('The next read is a hit' is false if the item was evicted, expired or lost in between), K7 (multiplying holds only for parts that fail independently, which K8 says). For players these become `boundary: "simplified"` with a true `boundaryNote`, and the statement names the condition: 'with no other read running at the same time' (K3), 'while the cache still holds it' (K4), 'that fail independently' (K7).
2. **Marked simplified, but silent on what is left out.** K9, K10, K11 and K12: each statement names its simplification in plain words. For K11: this model does not charge a miss the cache lookup.
3. **How.** As in amendment 10: copies marked `"rewords": "gold.json"` in a line's knowledge file. A reworded rule may now differ from its gold rule in `statement`, `boundary` and `boundaryNote`, and in nothing else. `content/knowledge/gold.json` stays byte-equal to `data/knowledge-rules.json`; `data/` is untouched; the package is corrected after the run. No id, source, number, kind or answer changes. The K3 and K4 copies from amendment 10 keep their new wording and gain the condition.
4. **`crack-cost`.** The family lists K1107 (repeating the hash), but no case of it has a repeat count, so that rule decides nothing there and a ruling can show a rule that played no part. K1107 leaves that family's rule list (`family.json`, `cases.json`); it stays where it decides (`crack-cost-cause`).
5. **Check.** `tests/d/check.mjs`: a reworded rule differs from gold in those three fields only, and a rule that is not `exact` has a `boundaryNote`. Lead D's note states: which rules differ and in which fields, `gold.json` byte-equal in `content/` and in the built game, lead C's `tests/c/check_stations.py`, the build's last line, and that the screen label for these rules reads 'Simplified model'.
6. **Correction after lead D's work, same day.** The note is required on reworded rules only. 157 other simplified rules in `content/knowledge/L01.json` to `L13.json` have no `boundaryNote`; the game never shows that field, so players miss nothing. Writing those notes is work for after the run. K1107 also left `solve.js`, `expected.json` and the oracle of `crack-cost`, because a ruling reads the solver's list; no answer changed.

## Amendment 12, 2026-12-24, every line ends with a Build Under Load station

Owner decision, in the owner's words: 'ابني الست محطات'. The contract review on `frozen-1` found requirement R3 broken: the plan the owner agreed to (U4, and D3 in `main-prompt.md`) ends every line with Build Under Load, and the game does so on 7 of 13 lines, as `data/curriculum.json` says. The package contradicted itself (D3 against C3 and the curriculum file). The owner's decision settles it: D3 wins.

1. **Six new stations, added after the present last station.** `L01-S10`, `L02-S10`, `L08-S10`, `L10-S09`, `L11-S10`, `L12-S09`. The game has 120 stations. No existing station changes its id, its place, its play or its content.
2. **Each one is a Build Under Load station like the eight outside line 13.** Template `build`; one new family in the pattern of the gold family `rush-hour`; the model in the oracle and in the engine, compared case by case; expected results from the oracle; a build that passes and builds that fail, one of them on budget; the 'Simplified model' label; the shared opening picture `rush-hour.webp`.
3. **It builds on its own line.** The scenario uses what that line's stations taught, and the rule for counting nodes (K1321) where nodes are counted. A new rule gets an id in that line's knowledge file, a source and a boundary, under the same originality rules as every other rule: vendor documentation, standards and the like; nothing from any course or publisher; nobody opens the repository the owner separated from, or its site.
4. **Lessons of this run apply from the first draft.** A ruling's first sentence is true for that scenario (fault 8). The rule that decides the first step is among the card's first three points, which stay about as long as the present ones (fault 7). Every call step has a ruling note (amendment 8). A retry stays near the size of the first try (amendment 9). A rule that is not exact says what it leaves out (amendment 11).
5. **The shell follows the content.** The map shows one more station at the end of those six lines. Every count a player reads (stations, progress, a finished line) comes from the content, not from a written number. A save or a transfer code made before this change still loads; a line finished before now shows one station left. No picture is drawn, generated or cropped for the new stations: until the owner sends six station pictures, those stations show no picture slot at all, the rule the game already follows for a picture that has not arrived (deferred blocker D-1, reopened for six pictures). Corrected the same day: an earlier wording said 'a plain frame'.
9. **The build tool.** It takes the station list from `data/curriculum.json` and refuses any other id. It also accepts stations listed in one small file in `content/` (the six ids, each with its line and its place), with title and goal from `content/lines/<Lxx>/titles.json`. An id in neither place still fails. With that list empty the tool's output is byte-equal to before. As built by lead A (`main` `c3b1a60`): the list is `content/lines/<Lxx>/added.json`, `[{ "id", "title", "play": "rush-hour", "goal" }]`; title and goal live there, not in `titles.json`; the id must be the line's next number.
6. **`data/` is untouched.** `data/curriculum.json` keeps 114 stations until the package is corrected after the run; the game's own content is what the build tool reads. `gold.json` stays byte-equal to `data/knowledge-rules.json`.
7. **Who.** Lead C: the six scenarios, families, models, cases, station files, cards and rules (lead C may append rules to the six lines' knowledge files; lead D is told). Lead A: the map, counts, saves, the plain frame, tests and journeys, and the Game-Anything records. Lead D: its checks count 120 stations and still pass.
8. **Check.** For each new station: `tests/c/check_stations.py`, engine against the oracle with 0 mismatches, generated cases with 0 failures, and one passing and one failing build seen on a screen at 390×844 and 1280×800 with the first ruling sentence written down. Then a new build, a new freeze, the 28 suites, the journeys and step 8 again; the contract reviewer judges R3 again.
