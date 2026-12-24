# a-grey notes

Status: stopped at the tool-call cap. Point 1 done (360x640 only partly), 4 partly, 2 and 3 not started. Uncommitted on `a/core` (`5827a8a`).

## Changed

| File | What |
| --- | --- |
| `game/styles/card.css` | phones 700px high or less: station pictures hidden, diagram minimum 168px. Before, the card showed one and a half lines of the rule, cut, with More |
| `game/styles/ui.css` | same phones: after a wrong `mark` answer the sheet is 50% and the board tray is tighter. Before, "Right answer" was under the sheet |

- Both seen fixed at 360x640, station 5. **`sw.js` was not rebuilt** (build nothing): run the build before the gate, or an installed copy keeps the old styles.
- Card change not looked at on rush or build stations (picture above the diagram).
- `node --test tests/a/*.test.mjs`: 60 pass. No JavaScript changed.

## Newcomer path, station 5

Nothing stopped the path. Next step and where to press were clear on every screen. No console or page errors in the 1280 run.

- 390x844 and 1280x800: whole path played (first step wrong and right, second wrong and right, station done, line).
- 360x640: title to the first wrong ruling only. Second step and station done not played.
- Wrong answer's replay, picture by picture: a newcomer sees why ("C is new: B leaves", "Right answer B"). Second step ruling says it outright ("A leaves when D arrives, not B.").
- Time, estimated from text and presses, not timed with a person: title to map 30 s, map to Start 30 s, each try with replay and ruling 40 to 60 s. Two steps with one wrong try each is about 4 min; all right first time about 2 min.
- Stills: `production/evidence/greybox/` 01-14 (390), 15-21 and 35-36 (360), 22-34 (1280).

## Faults left, worst first

| What | Size | Whose file |
| --- | --- | --- |
| Retry gives a different case with no word saying so; seen: 2 keys and 4 reads became 3 keys and 9 reads (phone), 1 key and 9 reads with 8 to leave (desktop); second step 3 keys became 4 | all | `content/families/lru-evict*`, lead D; `game.js` picks a new case per attempt by design |
| "Room for 1 keys" | all | `content/families/lru-evict/family.json`, lead D |
| After "station done" the line shows only a tick; nothing suggests what next | all | mine, design question, not changed |
| Second step wrong: a "Wrong" box repeats the sheet's "Not this time"; at 1280 the key buttons stay under the board | 390, 1280 | `src/play/`, other lead |
| Card title gets a focus box when the card is opened from a typed address (not by clicking) | 360 | mine, harmless |

## Remaining for a fresh worker

1. 360x640: second step wrong and right, station done, back on the line.
2. Point 2: L04-S01 wrong once on the phone.
3. Point 3: L05-S02 cue and drag; keyboard-only rulings at 360x640; resize with a ruling open; replay again from under the ruling.
4. Point 4: reduced motion once, 350 ms between `step` presses, Escape, See it again and `back`. Seen already: `step`, `skip`, `next`.

Testing note: the service worker and the HTTP cache serve old CSS after an edit; close the `agent-browser` session and reopen.
