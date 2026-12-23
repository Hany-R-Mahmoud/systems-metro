# Facts check, line 5 (stations S01 to S08; S09 skipped)

Sources opened 2026-12-23. Hand answers for every listed case of all 11 families were fixed before `expected.json` was opened: all match.
Rule verdicts: 29 OK, 0 WRONG, 0 UNSUPPORTED, 0 SECTION.

## Rules

| id | verdict | evidence | fix |
|---|---|---|---|
| K501 | OK | 5.5.4: a primary key may be one or several columns, unique and not null. | none |
| K502 | OK | 5.5.5: filled values must appear in the referenced table; the order-items example shows many rows pointing at one. | none |
| K503 | OK | 11.1: without an index the whole table is scanned; the index is kept in step and adds write cost. | none |
| K504 | OK | 65.1.4.1: internal pages point one level down, leaf pages point to table rows. The page count is marked as the game's. | none |
| K505 | OK | 11.12: the source's example is a table on one disk page. "Very few pages" is a little wider; the comparison of counts is marked as the game's. | none |
| K506 | OK | Glossary, Atomicity: all or none, no partial result after recovery. | none |
| K507 | OK | Glossary, Consistency: an unresolved violation at commit rolls back. | none |
| K508 | OK | Glossary, Isolation. | none |
| K509 | OK | Glossary, Durability. | none |
| K510 | OK | 13.2 table: dirty read allowed by the standard only at Read Uncommitted. | none |
| K511 | OK | 13.2 table: not possible at Repeatable Read and Serializable. | none |
| K512 | OK | 13.2: phantom and serialization anomaly definitions; only Serializable rules out both. | none |
| K513 | OK | 13.2.1: view per query. 13.2.2: view from the first non-transaction-control statement. | none |
| K514 | OK | Kent 3: whole key and nothing else; partial-key and non-key facts move out. | none |
| K515 | OK | Kent 3.1: repeats, multiple updates, disagreement, lost fact; reads join two records. | none |
| K516 | OK | 7.2.1.1: one row per matching pair. | none |
| K517 | OK | 7.2.1.1: unmatched left rows added with nulls. | none |
| K518 | OK | O'Neil 3.2: search to leaf, update, write the dirty page; random keys are not buffered. The one write is marked as the game's. The page prints "I/O Costs" (capital C only). | optional capital |
| K519 | OK | Bigtable 4, 5.3, 5.4: commit log, sorted memtable, frozen to an immutable file. | none |
| K520 | OK | Bigtable 5.3, 5.4: merged view, deletion entries suppress older data. Stopping at the first entry is marked "This game". | none |
| K521 | OK | Bigtable 6, Bloom filters: says whether a file might hold the key. | none |
| K522 | OK | "Key-value data stores": unique key, whole-value writes, poor value lookups. | none |
| K523 | OK | "Document data stores": named, nested fields, per-document schema, multi-field indexing. | none |
| K524 | OK | "Column-family data stores": sparse rows, column families, IoT telemetry. | none |
| K525 | OK | "Graph data stores": nodes, edges, variable-depth traversal. | none |
| K526 | OK | 28.3: log flushed before data files are written. It does not say what a due page writer does (see problem 1). | see 1 |
| K527 | OK | 28.4: success returned after the flush. | none |
| K528 | OK | 28.5: redo starts from the latest checkpoint; earlier changes are on disk. | see 2 |
| K529 | OK | 28.4: success before the flush; loss, not corruption. | none |

## Problems

1. **A rule needed to solve `wal-commit` is nowhere.** `solve.js` makes the page writer flush the log first. K526 and S08 point 2 only forbid writing the page early, so a player may expect the writer to wait. `wal-commit-05` and `-09` depend on it (and many seeds); a "waits" reading gives `change, crash, redo, old`.
   Fix: K526 statement: "Write-ahead rule: before a changed page is written to the data files, the log record for the change must be on permanent storage; if it is not there yet, the log is flushed first." Point 2: "Before changed data goes to the data files, its log record must be on disk. If it is not yet, the log is flushed first."
   New source, opened: https://raw.githubusercontent.com/postgres/postgres/master/src/backend/access/transam/README , heading "Write-Ahead Log Coding" (PostgreSQL's own source tree). Use it as K526's source and section.
2. **The `wal-commit` timings are not marked as a simplification.** K526 to K529 are all `exact`, so the ruling shows no "Simplified model". The game also lets one flush cover the change and its commit: in `-05` a page-writer flush triggers the reply, in `-09` it saves the commit. A real write-ahead flush only has to reach the page's change record.
   Fix: K528 (on every case) `boundary: simplified`, add "This game treats a change and its commit as one log record, flushed together."
3. **Seeded `wal-commit` can show "Flush log" before "Client told saved" in asynchronous mode** (110 of 2000 seeds at level 0, 58 of 2000 at level 1). The reply is sent at the change and takes 2 ms, but no text says when it is sent, and S08 point 5 and K529 say success is reported before the log is on disk. No listed case does this. Fix in `wal-commit/solve.js` `generate`: `if (c.mode === 'async' && t.flush < t.ok) continue;`
4. **S04 card lacks a rule its board needs.** No point mentions the serialization anomaly; "Two doctors" and "Shared budget" (`al-phantom-at-rr`, `al-04`, `al-05`, `al-06`, `al-08`) need it. It is only in K512 under Sources.
   Fix point 4: "A phantom changes a search's rows; a serialization anomaly fits no one-at-a-time order. By the standard, only Serializable surely stops either."
5. **S06 card does not give the read order or the stop,** although `engine-read` asks for ordered taps. Both are only in K520 under Sources.
   Fix point 4: "This game's LSM read checks memory, then files newest first, and stops at the first entry for the key, even a deletion."
6. **`acid-guard` "Trip booking"** names no transaction or commit: a removal after a hotel call times out reads as a clean-up delete, not atomicity. Used in `ag-rule-refusal`, `ag-07` and seeds.
   Fix: "The flight row is in, then the hotel step fails before commit. The flight row is gone too." Change `solve.js`, `cases.json` and `oracle/families/acid-guard.py` together (matched by text).

## Smaller fixes

- S01 point 3 reads as if an empty foreign key is refused, against point 4: "A filled foreign key must match a key that exists in the table it points at."
- S06 point 5 overstates the filter: "A Bloom filter can let a read skip a file that lacks the key. A possible match still needs a look."
- `store-match` "Meter data": "mostly empty rows" reads as rows that are empty. "Billions of rows with mostly empty columns, scanned one column group at a time." (`solve.js`, 3 places in `cases.json`, `oracle/families/store-match.py`).
- `anomaly-level` label "Invoice totals" sits on a one-row read; "totals" suggests many rows. Rename to "Account balance" (`solve.js`, `cases.json`).

## Game simplifications

| item | marked | clear | against source |
|---|---|---|---|
| Page counting (K504, K505) | yes, rule text and "Simplified model"; S02 point 3 states it flatly | yes; the board adds "each on its own page" | no |
| One page write per update (K518) | yes | yes; the board says each key is on its own leaf page | no |
| Stop at first entry (K520) | yes, in the rule | not on the card (problem 5) | no |
| `wal-commit` timings | no (problem 2) | partly (problems 1 and 3) | no, apart from being simpler |

## Boards, giveaways, titles

- `column-home` and `engine-read` `board` objects agree with their cases and with `boardOf`. Neither gives the answer: the facts and file contents are the question's own data.
- No `ask`, label or card point gives a tempting case's answer beyond the plain rule. Case `note` is not rendered by the real templates (only `src/ui/stub-play.js`).
- Pools in `solve.js` (`acid-guard`, `anomaly-level`, `column-home`, `store-match`): bins are right; wording issues above only.
- Titles are accurate. Two goals overstate (`systems-metro/game/content/index.json`): S02 "instead of a full scan", while some cases show the index reads more; suggest "Count the pages an index reads against a full scan." S08 "make a write survive a crash", while several cases lose it; suggest "Order what happens to a write when the power fails."
