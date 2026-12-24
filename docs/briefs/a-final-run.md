# The last reviews: how the lead runs them

Start when the dispatcher says the build on `main` is frozen. Merge `main` into `lead/a-shell`, then into `a/core`; `git diff main -- systems-metro/game` must be empty in both. Run the tool from `../a-shell-core`.

| Order | Brief | Before | After |
|---|---|---|---|
| 1 | `a-firstlook` | `npx ga verify systems-metro --only firstlook --json`; copy its two pictures to a folder in the scratchpad | write `qa/firstlook.json` from the answers word for word, with the rows' `screenshot` and `sha256`; run the command again |
| 1 | `a-blind` | `npx ga session blind systems-metro --host manual --out <new folder in the scratchpad>`; copy the brief beside the pack | `npx ga session blind systems-metro --finish <ticket>` |
| 2 | `a-review` | `npx ga session review systems-metro --host manual` | `npx ga session review systems-metro --finish <ticket>` |
| 3 | `a-artreview` | `npx ga session art-review systems-metro --host manual` | `npx ga session art-review systems-metro --finish <ticket>` |

- `a-firstlook` needs no browser for its worker, so it runs beside `a-blind`. The others take turns: one browser per lead. Four different fresh workers.
- What counts as the result of the blind run, set before it starts: the line-complete card of any line. The player isn't told. All 114 stations are not asked of a newcomer; the report says so.
- All four are bound to the build digest, which covers every file under `systems-metro/game/`, plus the id, version and entry in `ga.json`. `firstlook` is also bound to the `firstlook`, `onboarding` and viewport parts of `ga.json`. The rule check (`a-rules`) has no digest; it names its revision.
- `qa/` is outside the digest. Results are kept as they come, also a fail.
