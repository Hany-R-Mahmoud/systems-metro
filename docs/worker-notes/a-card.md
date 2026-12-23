# a-card notes

Done. Dev page: `systems-metro/game/src/card/_dev.html?view=title|card-long|card-short|card-nodiagram|card-closed|ruling-ok|ruling-two|lineend` (serve `systems-metro/game`).

## For a-core when wiring

| Argument | Shape expected |
|---|---|
| `line` | curriculum line: `{ id, name, hex, stations: [] }`; `--line` and `--line-text` are set from `hex` |
| `station` | `{ title }` |
| `rules` | rule objects `{ statement, sourceId, section }`; ruling: the deciding rules only |
| `sources` | array of source objects `{ id, publisher, url }` |
| `progress` (title) | `{ done, total }` stations; line hidden while `done` is 0 |
| `doneLines` / `total` (line end) | finished lines (count or ids) / lines on the map |
| `frame` | a 4:3 element; CSS makes it the width of its wrapper |

- Link `styles/card.css` in `index.html`.
- Card, title and line end size themselves to `100dvh - 56px`; give their container no padding or margin, or the page will scroll. The title fits with or without the top bar.
- Ruling takes the height of its container, at most 46dvh on a phone; the shell places it below or beside the board.
- Call the mount functions with `el` already in the document (the card measures).

## Strings (key: fallback)

title.about, title.start, title.count (`{done}`, `{total}`), title.progress (Backup), credits.title,
card.start, card.sources, card.close, card.more, card.back, card.done, card.notDone, card.closed,
ruling.ok, ruling.no, ruling.stationDone, play.next, play.retry, model.label,
lineend.title, lineend.stations (`{count}`), lineend.lines (`{done}`, `{total}`), nav.map.

## Choices to check

- The progress button says "Backup": "Progress" has eight letters, over the limit.
- `last` with a right answer adds "This station is done."; the button stays "Next".
- `data-ga-action` values beyond the brief: `source` on source links; Close uses `sources`. The ga adapter should not treat `source` as a game action.

## Checked

- `node --check` passes on `card.js`, `ruling.js`, `title.js`, `line-end.js`, `_dev-data.js`. No test files of my own.
- 390×844 and 1280×800: no page scroll on the long card; six 160-character points split 3 and 3 on the phone, fit whole on desktop; diagram top does not move on More.
- Keyboard: More, Sources, Escape, Close; focus returns to Sources.
- Not checked: real screen reader, other browsers than Chrome, screens shorter than 516 px (the card keeps 460 px and the page scrolls).
