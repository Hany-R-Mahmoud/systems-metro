# a-pics2 notes

Status: done. Uncommitted on `a/core`.

## Fixed
- Build cards showed `rush-hour` beside the station's own picture. Now only the station's picture; the diagram shows on the phone too. `rush-hour` is the fallback when a station has no picture (`src/main.js`).
- Card pictures grow when there is room (desktop 192, phone 128) and stay at 160 / 96 when the text would not fit or the diagram would get under 240px (`src/card/card.js`, `styles/ui.css`).
- Line list pictures 48px on the phone (was 40), 47px on desktop (`src/world/line.js`).
- Ruling pose 96px on desktop (phone stays 56, the words need the room).
- How-to pictures on the phone 128x96 (was 112x84). Empty-progress picture 320px (was 240).
- `conductor-rest` had no place left: it now sits in the menu's "Install" item (`src/ui/offline.js`).
- Removed the unused phone rules for a build card with two pictures.

## Seen
Both sizes: cards from all 13 lines (L10-S04 has no content), all 13 line pages, all 13 line-end cards, network-complete, how-to first and from menu, empty progress, offline, cheer, oops, install item (desktop only).
`think` shows only while sources load and was not caught. Line pages show the banner only, so no picture is doubled.

## Stills
18 screens at 1280x800 and 390x844, scale 1, real clicks without `?hook=1` (line-end and network-complete use the hook; offline is mounted by script). Seen with Read as contact sheets; `replay-1280` also full size. Some are byte-equal to the old files, so git shows no change.
Console and page errors during the still runs: none.

## Place check (L04-S01, phone, wrong answer)
No: right-answer chips do not cover a box. They are listed under the diagram. The ruling sheet leaves only part of that list visible without scrolling.

## Still wrong, not mine or left
- Closed stations (lines 9 and 10) show no station picture on the card (`card.js` returns early). Left: content is still coming.
- Phone ruling: source link below the inner fold (known, gate note 9).
- `src/play/`: chip "A trip" breaks into "A" / "trip" on the phone cause step (`play.css`).
- `update.css` owns the offline picture's size; it looks right.

## Pictures the owner may want redrawn
Small drawing inside a mostly empty frame, hard to read at list size and weak on the card:
- `station-L13-S01` (cables and sign, very thin lines)
- `station-L07-S03` and `station-L07-S02` (a narrow row in the middle of the square)
- `station-L09-S01` (three tiny parts)
- `play-journey` (a thin band across the middle)
- `empty` (small bench, wide margins)
`rush-hour` has a red track; it now shows only as a fallback.
