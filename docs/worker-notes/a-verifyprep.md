# a-verifyprep: what `npx ga verify systems-metro` will ask

Reading only, nothing run. "(guess)" marks a claim not read in the code. Files are under `node_modules/game-anything/harness/cli/`. Game files may have changed while this was read (another worker is on `game/`).

Default profile: no `production` suite, no portfolio art review (`ga.mjs:993`, `lib/registry.mjs:84`). Any one FAIL makes the whole run FAIL (`registry.mjs:69`). `controls` is not part of verify (`registry.mjs:19-33`).

## 1. Suites (28)

Count: 13 fail (11 sure, 2 likely), 1 not run, 5 switched off, 9 can't tell, 0 sure passes.

| Suite | Needs | Today | Decided at | Smallest honest fix |
|---|---|---|---|---|
| launch | `__GA__` v1, exactly one idle action, no page errors | can't tell (looks fine) | `lib/suites.mjs:94-118` | none seen |
| render | something on the first screen moves within 1.5 s | **fail, likely** (guess: no looping motion found in `src/`, `styles/`, `index.html`) | `lib/suites.mjs:155` | real idle motion on the opening screen (game worker, owner taste) or record as limit |
| input | every legal action has a visible `[data-ga-action]` | **fail**: adapter offers `wait`, no element carries it | `lib/suites.mjs:171-175,247`; `ga-adapter.js:25` | a visible control for `wait` would exist only for the tool: record as limit. `inputWitness` in ga.json is the other route the code offers (`suites.mjs:214`): real click cases that change state, true of this game (game worker writes cases) |
| restart | reset and snapshot exact; Restart button only if marked | can't tell | `lib/suites.mjs:289-322` | none seen |
| coreLoop | some episode ends | **fail**: `won` needs all 114 stations inside 600 steps (guess that no policy gets there) | `lib/suites.mjs:442` | see section 2 |
| i18n | locale tables, replay equal per locale and viewport | can't tell | `lib/i18n.mjs:467` | - |
| feel | click acknowledged within budget | can't tell | `lib/ux.mjs:1099` | - |
| onboarding | `[data-ga-goal]`, `[data-ga-prompt="open:map"]`, `[data-ga-confirmed]`; at most 4 start choices; levels.json first beat teaches | **fail**: game has none of these markers | `lib/ux.mjs:201` (openingEvidence), `lib/suites.mjs:758-794` | add the markers to the real goal line, first button and its response (game worker) |
| readability | font at least 18px, contrast 4.5, nothing off screen or covered | can't tell | `lib/suites.mjs:559-622` | - |
| copy | `title` and `subtitle` in `game/i18n/en.json`, shown with `[data-ga-copy]`; opening markers; short plain sentences | **fail**: neither key nor marker | `lib/copy.mjs:84-87,150` | add both (game worker) |
| firstlook | opening markers, then `qa/firstlook.json` from a newcomer, or `--firstlook-provider` | **fail** (markers); after that not run until ballots exist | `lib/firstlook.mjs:275,309,317` | markers, then ballots by a fresh non-builder session |
| blind | `qa/` blind play report bound to the build | not run | `lib/blind.mjs:190-197` | `npx ga session blind <dir> --host manual`, fresh newcomer session |
| notext | - | off: `notext.textDriven` | `lib/registry.mjs:56` | none |
| ux | layout, touch, menu-share probes; loss checks skipped by `ux.loss: none` | can't tell | `lib/ux.mjs:995-1001,927-933` | - |
| assets | ledger matches `game/assets/`, reuse font licence valid | can't tell (looks fine; folder holds only the manifest) | `ga.mjs:48`, `lib/assets.mjs:141` | - |
| anim | `ga.json` `anim.cases` | **fail**: no plan | `lib/anim.mjs:315` | declare cases for real motions on a board (game worker); also needs `[data-ga-world]` (`anim.mjs:106`) |
| art | `look` complete; live art checks; no style pack is a pass | can't tell | `ga.mjs:80-101`, `lib/art.mjs:287`, `lib/styles.mjs:858` | - |
| world | `[data-ga-world]` covering enough of the screen, actions in it | **fail, likely** (no marker; `judgeWorld` not read) | `lib/art.mjs:513` | mark the real map and board as world (game worker). `world.layout: non-spatial` would be false here: a metro map is spatial |
| life | `window.__GA_LIFE__` from the painted frame | **fail**: not published | `lib/life.mjs:~176` | publish it for the real scene motion (`cast: scene`), else record as limit |
| outcome | informed wins at least 60%, random at most 5%, somebody loses | **fail**: nothing can be lost | `lib/suites.mjs:457-460` | record as Game-Anything limit |
| difficulty | `phase()` returns only levels.json ids; death rate rises with planned difficulty | **fail**: adapter returns `map`, `line`, ... and nobody dies | `lib/suites.mjs:944-958`; `ga-adapter.js:39-44` | record as limit (the phase ids could be fixed, the zero death rate cannot) |
| dominance | no single action type wins half the time | can't tell; likely a hollow pass (nobody wins) | `lib/suites.mjs:1010-1012` | do not report it as balance evidence |
| coverage, determinism, env, mastery | - | off: `claims.agents: false` | `lib/registry.mjs:36-46` | none; `env-card.md` already says so |
| groundTruth | rule sources; each skill rule has `verification`, `boundary`, and `boundaryNote` if not exact; informed beats misconception player by 30 points | **fail**: K6 (first non-exact rule) has no `boundaryNote` | `lib/suites.mjs:525-546` | add true `boundaryNote` to K6, K8-K12 (knowledge owner). Then it still fails: `actionTags()` is `[]` and informed wins 0 |
| spec | every visual/play requirement judged `built` with evidence in `qa/review.json`, reviewer not the builder, current digest | **fail**: nothing assessed | `lib/suites.mjs:636-673` | review by a non-builder session after the last change |

Correction to the brief: `qa/ground-truth.json` is read only when `requirements.json` has `learningClaim` (`suites.mjs:515,548`). It has none, so verify does not ask for it today. Do not add the claim without the evidence.

Run time risk (guess): `informed` does a tree of rollouts per step (`agents.browser.js:84-110`) on a DOM game, and groundTruth adds 12 misconception corpora. A suite is cut off as FAIL after 60 min (`ga.mjs:215`, `GA_SUITE_TIMEOUT_MIN`). Verify may take hours.

## 2. Players

The package holds no players file. The harness injects its own `lib/agents.browser.js` (`lib/runtime.mjs:11,309`), which sets `window.__GA_AGENTS__ = { episode, hash, runScript, badNumbers }` (`:232`). Policies: idle, random, informed, noisy, mono, misconception (`:112-137`). `episode(agentName, seed, opts, entry)` returns a record; `opts` is `playtest` = defaults (episodes 12, random 40, idle 6, maxSteps 600, minWinSteps 20, rollouts 4, depth 24) overridden by `ga.json playtest` (`runtime.mjs:20-21,110`).

What the game supplies is `window.__GA__`: `version: 1`, `reset(seed)`, `state()` (JSON), `status()` = `playing|won|lost`, `legalActions()` = `[{id, label, idle?}]` with exactly one idle, `step(action)`, `progress()` 0..1, `snapshot()`, `restore(snap)`, `actionTags(action)` = `['K6:violate']`, `phase()` = beat id, optional `withoutNotifications(fn)`.

`informed` = drops moves tagged `:violate`, then searches using only `status()` and `progress()`. With no tags and `progress()` counting finished stations, it knows nothing.

Can it finish within 600 steps? (all guesses)
- All 114 stations: no. That is about 5 steps per station, including opening and starting it.
- One line (about 9 stations): not reliably.
- One station: the step budget is ample, but reward only at the end means search may still miss multi-move boards. It would need a `progress()` that reflects how right the current board is, and real `:violate` tags.

Meaning of the words:
- `won` = one run's stations are all ruled right. A station-long run is true of the game (a station does get done), but `reset(seed)` would have to start a seed-chosen station. That is a game-design change to the adapter, not a number.
- `lost`: there is no honest meaning. A wrong Run gives a ruling and Retry. `coreLoop` accepts `won` alone, so it can pass truthfully. `outcome` requires a `lost` (`suites.mjs:460`), so it cannot pass truthfully; declaring a loss would also contradict `ux.loss: none`. Record as limit.
- groundTruth with station-long runs: each rule's misconception must be offered in at least 50% of informed games (`suites.mjs:543`), which 12 rules on different stations cannot do (guess). Record as limit, or the owner and lead design a real "tour" round that uses all rules. Setting `claims.knowledge: false` would only please the tool.

Raising `playtest.maxSteps` is allowed by the code, but it does not give `informed` any knowledge and makes the run much longer.

## 3. Only the owner can supply
1. Whether to accept the Game-Anything limits (outcome, difficulty, probably groundTruth, maybe render and input). The full run cannot end PASS with them.
2. Any new idle motion on the opening screen (taste).
3. Permission to send screenshots to an outside model, if `--firstlook-provider` is used.
4. Own play and transfer attempt: only if a `learningClaim` is ever added.

A newcomer for blind and firstlook and a reviewer for spec need not be the owner; they must not be the builder.

## 4. Order of work
1. Write now: `boundaryNote` lines; `title`/`subtitle` and `[data-ga-copy]`; goal, prompt, confirmed markers; `data-ga-world`; `anim` cases; `__GA_LIFE__`; decide `wait` (witness or limit) and render motion; write the limits list; lead decides whether any station-round adapter work is worth it (none of it gets `outcome` to pass).
2. Then run cheap suites one by one with `--only` to settle the nine "can't tell" rows (not this worker).
3. After the last game change (bound to the build digest): `qa/review.json`, `qa/firstlook.json`, blind play report. Any later change to the game voids them (guess on exactly which files the digest covers).
4. From the verify run itself: screenshots, `qa/verification.json`, i18n shots (guess), all suite verdicts.

## 5. Commands, cheap suites first

Decision of the dispatcher, 2026-12-24: the limits are accepted, no motion is added to the opening screen, nothing is faked. Run from the root of the `main` checkout, one at a time, output to `.logs/verify-<suite>.log`. The last seven play whole games or close to it and may take long; each is cut off as a fail after 60 minutes (`GA_SUITE_TIMEOUT_MIN`). Expected results come from reading the code, not from a run.

| Suite | Command | Expected |
|---|---|---|
| launch | `npx ga verify systems-metro --only launch` | pass likely |
| restart | `npx ga verify systems-metro --only restart` | can't tell |
| i18n | `npx ga verify systems-metro --only i18n` | can't tell |
| feel | `npx ga verify systems-metro --only feel` | can't tell |
| copy | `npx ga verify systems-metro --only copy` | fail now; pass likely after a-markers |
| readability | `npx ga verify systems-metro --only readability` | can't tell |
| ux | `npx ga verify systems-metro --only ux` | can't tell |
| assets | `npx ga verify systems-metro --only assets` | pass likely |
| art | `npx ga verify systems-metro --only art` | can't tell |
| world | `npx ga verify systems-metro --only world` | fail now; can't tell after a-markers |
| onboarding | `npx ga verify systems-metro --only onboarding` | fail now; pass likely after a-markers |
| anim | `npx ga verify systems-metro --only anim` | fail; limit unless a real motion fits |
| life | `npx ga verify systems-metro --only life` | fail; limit unless a real motion fits |
| firstlook | `npx ga verify systems-metro --only firstlook` | fail now; not run after a-markers until a newcomer has answered |
| blind | `npx ga verify systems-metro --only blind` | not run until a newcomer has played |
| spec | `npx ga verify systems-metro --only spec` | fail until an outside review of the last build is imported |
| notext | `npx ga verify systems-metro --only notext` | off (text game) |
| coverage | `npx ga verify systems-metro --only coverage` | off (no agent claim) |
| determinism | `npx ga verify systems-metro --only determinism` | off (no agent claim) |
| env | `npx ga verify systems-metro --only env` | off (no agent claim) |
| mastery | `npx ga verify systems-metro --only mastery` | off (no agent claim) |
| render | `npx ga verify systems-metro --only render` | fail: limit, the opening screen is still |
| input | `npx ga verify systems-metro --only input` | fail: limit, the wait action has no control |
| coreLoop | `npx ga verify systems-metro --only coreLoop` | fail: limit, a win needs all 114 stations |
| outcome | `npx ga verify systems-metro --only outcome` | fail: limit, nothing can be lost |
| difficulty | `npx ga verify systems-metro --only difficulty` | fail: limit, nothing can be lost |
| dominance | `npx ga verify systems-metro --only dominance` | can't tell; a pass here says nothing about balance |
| groundTruth | `npx ga verify systems-metro --only groundTruth` | fail: limit even with the notes on K6 and K8 to K12 |
