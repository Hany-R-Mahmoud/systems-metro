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
