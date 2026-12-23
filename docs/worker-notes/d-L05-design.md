# Line 5 (Database Line): family designs

Written with `content/knowledge/L05.json` and `content/lines/L05/`. L05-S09 is lead C's (amendment 2). No title or goal needed correction.

## Stations

| Station | Family | Template | Rules |
|---|---|---|---|
| S01 | `insert-check` | `mark` | K501, K502 |
| S02 | `index-pages` | `dial` | K503, K504, K505 |
| S03 | `acid-guard` | `sort` | K506 to K509 |
| S04 | `anomaly-level` | `sort` | K510, K511, K512 |
| S04 | `snapshot-read` | `dial` | K513 |
| S05 | `column-home` | `sort` | K514, K515 |
| S05 | `join-rows` | `dial` | K516, K517 |
| S06 | `engine-read` | `mark` | K504, K520, K521 |
| S06 | `engine-write` | `dial` | K518, K519 |
| S07 | `store-match` | `sort` | K522 to K525 |
| S08 | `wal-commit` | `order` | K526 to K529 |

## Common to all

- All new. `tag` equals the family name. `solve` returns `{ answer, rule or rules, ...detail }` with `answer` in the template's shape, so `view.expect` is left out. `ask` is at most 110 characters.
- `generate(seed, tag, level)` (amendment 4). Level 1 is what each family's "Level 1" line says, on top of new values.
- No station sets `first`: put the plain opener first in `cases.json`, never the boundary.
- Fixed-set families (`acid-guard`, `anomaly-level`, `column-home`, `store-match`) say "fixed" in `replay`. The pools below are the exact item texts; the oracle keys its table on them.
- Sort families with sentences: `facts` is one `{ label: item label, value: sentence }` per item, so at most 6 items, and no strips or parts.
- Cause steps (amendment 4) are not designed here.

## insert-check (S01)

Decides which new rows a table with a primary key and a foreign key refuses.

**Inputs.** `customers`: 2 to 4 ids. `orders`: 2 to 3 rows `{ id, customer }`. `mayBeEmpty`: whether the order's customer may be empty. `rows`: 5 to 8 of `{ tile, id, customer }`, `id` and `customer` a number or null, `tile` `n1`, `n2`, ...

**Model.** Each row is tried alone against the tables shown. Refused if `id` is null, `id` is already an order id, `customer` is a number with no such customer, or `customer` is null and `mayBeEmpty` is false. Otherwise accepted.

**View.** `facts`: "Customer ids": "1, 2, 5"; "Orders now": "10 (cust 5), 11 (cust 1)"; "Order id": "primary key"; "Order cust": "foreign key, may be empty" or "foreign key, must be filled". `items`: one per row, label "id 12, cust 5", "id none, cust 1" or "id 14, cust none" (at most 18 characters).

**Answer** `["n2", ...]` (ids marked). Ask: "Each new order row is tried on its own. Tap every row the database refuses."

**Worked example.** Customers 1, 2, 5; orders 10 (cust 5), 11 (cust 1); may be empty. n1 (12, 5), n2 (10, 2), n3 (13, 9), n4 (14, none), n5 (none, 1). Answer `["n2","n3","n5"]`. With "must be filled": `["n2","n3","n4","n5"]`.

**Seed varies** the ids, the existing orders, `mayBeEmpty` and which kinds of row appear. Every case has at least two refused and at least two accepted rows.
**Boundary** (`ic-empty-customer`): the same empty customer, accepted or refused by the column setting.
**Tempting mistake** (`ic-repeat-customer`): refusing n1 because customer 5 already has an order.
**Level 1:** every case has an accepted row that repeats a used customer, an empty-customer row, and a row whose `id` equals a customer id that is free as an order id (accepted).

## index-pages (S02)

Decides how many pages each way reads, and whether the index reads fewer.

**Inputs.** `rows`, `rowsPerPage`, `levels` (2 to 4), `matches` (1 to the table's page count).

**Model** (simplified, say so in the ruling). Full scan reads `scan = ceil(rows / rowsPerPage)` pages. The index way reads `levels + matches`: one index page per level, then one table page per match, each match on a different page. Fewer means strictly fewer.

**View.** `facts`: "Rows in table": "{rows}"; "Rows per page": "{rowsPerPage}"; "Index levels": "{levels}"; "Matching rows": "{matches}, each on its own page". `dials`: `scan` "Full scan pages", `index` "Index way pages"; each min 0, max 200, start 0. `flags`: `fewer` "Index reads fewer". Keep `scan` at most 100.

**Answer** `{"parts":[{"scan":n,"index":m}],"flags":{"fewer":bool}}`, so `solve.answer` takes that shape. Ask: "Set the pages each way reads. Is the index way the smaller one?"

**Worked example.** 1000 rows, 50 per page, 3 levels, 4 matches: scan 20, index 7, fewer true.

**Seed varies** all four numbers; both flag values appear.
**Boundary** (`ip-equal`): 990 rows, 50 per page, 3 levels, 17 matches: 20 and 20, so false.
**Tempting mistake** (`ip-index-not-worth-it`): 300 rows, 50 per page, 3 levels, 5 matches: 6 and 8, false, although an index exists. Also rounding the page count down when `rows` is not a multiple.
**Level 1:** `rows` is not a multiple of `rowsPerPage`, and `levels + matches` is within 2 of `scan`.

## acid-guard (S03)

Decides which property protects the data in a concrete situation. Bins: `a` "Atomicity", `c` "Consistency", `i` "Isolation", `d` "Durability".

**Inputs.** `items`: 4 to 6 of `{ id, label, text }` drawn from the pool, ids `t1`...

| Bin (rule) | Label | Text |
|---|---|---|
| a (K506) | Bank transfer | The server dies after the debit, before commit. After restart the debit is gone. |
| a | Trip booking | The flight row is in, then the hotel call times out. The flight row is removed. |
| a | Price update | The job stops at row 500 of 900, before commit. No price has changed. |
| a | New account | The connection drops between two inserts, before commit. Neither row is kept. |
| c (K507) | Stock count | A declared rule bars stock below 0, so a sale leaving -1 is not committed. |
| c | Seat number | A declared rule allows one booking per seat. A second one for seat 12 fails. |
| c | Order owner | Every order must name a real customer. An order for a missing one fails. |
| c | Exam mark | The column must stay between 0 and 100. A mark of 140 is not accepted. |
| i (K508) | Half transfer | Before a transfer commits, another session's report sees both old balances. |
| i | Draft prices | Halfway through new prices, shoppers see none of them until the commit. |
| i | Seat hold | A booking is written, not committed. Another session does not list it yet. |
| i | Payroll run | Half the salaries are changed, not committed. Others still read the old ones. |
| d (K509) | Paid order | Commit succeeds, then the power fails. The order is still there afterwards. |
| d | Saved marks | Marks were committed, then the server crashed. All are present after restart. |
| d | Signed contract | Commit returned, the machine rebooted, and the signature row is still there. |
| d | Deposit | A deposit was committed just before a restart. It is still on record. |

**View.** `facts` and `items` from `items`; `bins` as above. Ask: "Which property is protecting the data in each case?"

**Worked example.** Stock count, Bank transfer, Paid order, Seat hold: `{"t1":"c","t2":"a","t3":"d","t4":"i"}`.

**Seed varies** the items and their order; at least 3 bins per case.
**Boundary** (`ag-crash-either-side`): a crash before commit (atomicity) beside a crash after commit (durability).
**Tempting mistake** (`ag-rule-refusal`): a declared rule refusing a change put under atomicity because something was undone.
**Level 1:** every case has an `a` item with a crash or lost connection, a `d` item and a `c` item, and 6 items.

## anomaly-level (S04)

Decides the weakest SQL-standard level that is enough for a job. Bins: `ru` "Read uncommitted", `rc` "Read committed", `rr` "Repeatable read", `se` "Serializable".

**Inputs.** `items`: 4 to 6 of `{ id, label, text }` from the pool.

| Bin (rule) | Label | Text |
|---|---|---|
| ru (K510) | Rough counter | A live dashboard figure. Uncommitted or changing values are all acceptable. |
| ru | Load watcher | Watches an import's progress. Unfinished or shifting rows do no harm. |
| rc (K510) | Refund screen | Must never act on a balance another session wrote and may still roll back. |
| rc | Price tag | Must not quote a price that is written but not yet committed. |
| rc | Stock alert | Must not raise an alert from a quantity its writer has not committed. |
| rr (K511) | Invoice totals | Reads one account row twice. Both reads must give the same balance. |
| rr | Grade slip | Looks up one student's mark twice. It must not change between the two. |
| rr | Fee check | Reads the same fee row at the start and the end. The values must match. |
| se (K512) | Shift roster | Lists who is on call, then lists again. No new matching row may appear. |
| se | Overdue list | Runs one search for overdue bills twice. The set of rows must not change. |
| se | Room search | Searches Monday's bookings twice. No extra booking may turn up. |
| se | Two doctors | Two check the rota, then each writes. The result must fit some one-by-one run. |
| se | Shared budget | Two buyers check the funds, then spend. It must end as if they took turns. |

**View.** `facts` and `items` from `items`; `bins` as above. Ask: "By the SQL standard, give each job the weakest level that is enough."

**Worked example.** Rough counter, Price tag, Grade slip, Shift roster: `ru`, `rc`, `rr`, `se`.

**Seed varies** items and order; at least 3 bins per case.
**Boundary** (`al-same-row-or-set`): a same-row job (rr) beside a set-of-rows job (se).
**Tempting mistake** (`al-phantom-at-rr`): a set-of-rows job placed in Repeatable read.
**Level 1:** every case has an `rr` item and two `se` items, one a search and one a two-writer item.

## snapshot-read (S04)

Decides what each of three reads returns in PostgreSQL.

**Inputs.** `level`: `read-committed` or `repeatable-read`. `start`: 10 to 99. `events`: in time order, each `{ who, do, value? }`: A does `begin` then three `read`s; writers B and C each `write` a value then `commit` or `rollback`. A writer ends before the next one writes. `board.labels`: one short label per event.

**Model.** A read sees the latest committed value: at the time of that read under Read Committed, at the time of A's first read under Repeatable Read. Uncommitted and rolled-back values are never seen. A never writes.

**View.** `facts`: "Database": "PostgreSQL"; "A's level": "Read committed" or "Repeatable read"; "Value at start": "{start}". `strips`: "In time order" from `board.labels` ("A begins", "A reads", "B writes 35", "B commits", at most 12). `dials`: `r1` "First read", `r2` "Second read", `r3` "Third read"; each min 0, max 99, start 0.

**Answer** `{"r1":n,"r2":n,"r3":n}`. Ask: "Set the value each of A's three reads returns."

**Worked example.** Start 20: A begins, B writes 35, B commits, A reads, C writes 50, A reads, C commits, A reads. Read committed: 35, 35, 50. Repeatable read: 35, 35, 35.

**Seed varies** level, values, where writes and ends fall, and rollbacks. At least one commit falls between two reads or before the first; values differ from each other.
**Boundary** (`sr-commit-before-first-read`): Repeatable read, B commits after A begins and before A's first read: A sees it.
**Tempting mistake** (`sr-view-at-begin`): answering 20, 20, 20 in the example. Also answering 50 for the second read (not yet committed).
**Level 1:** two writers, one rolls back, one commit falls between reads, and one commit falls between `begin` and the first read.

## column-home (S05)

Decides which table each column belongs in after splitting one wide table.

**Inputs.** `domain`, `items`: 5 or 6 of `{ id, label }` (the column names). `board.facts`: the domain's facts. Bins are `pair`, `one`, `two`, `three`, labelled per domain in `board.bins`.

| Domain | Bins (pair, one, two, three) | Facts (label: value) | pair | one | two | three |
|---|---|---|---|---|---|---|
| school | Student + course, Course, Student, Teacher | Student: has one name and one phone. Course: has one title and one teacher. Teacher: has one office. Mark and start date: one per student per course. | mark, start date | course title, teacher id | student name, student phone | teacher office |
| shop | Order + product, Order, Product, Customer | Order: has one date and one customer. Product: has one name and one list price. Customer: has one name and one city. Quantity and discount: one per product per order. | quantity, line discount | order date, customer id | product name, list price | customer name, customer city |
| flights | Flight + passenger, Flight, Passenger, Aircraft | Flight: has one date and one aircraft. Passenger: has one name and one passport. Aircraft: has one model and one seat count. Seat and meal: one per passenger per flight. | seat number, meal choice | flight date, aircraft id | passenger name, passport number | aircraft model, seat count |

**View.** `facts`: "One wide table, key": "student + course" (per domain), then the 3 or 4 domain facts (at most 5 in all). `items` from `items`; `bins` from `board.bins`. Ask: "Split the wide table: put each column where its fact belongs."

**Worked example.** shop: quantity, order date, list price, customer id, customer city: `pair`, `one`, `two`, `one`, `three`.

**Seed varies** domain, columns and order; every case has at least one `pair`, one `three` and one other bin.
**Boundary** (`ch-fact-of-a-fact`): the `three` column, a fact about a non-key column (K514).
**Tempting mistake** (`ch-in-the-middle`): teacher office under Course (or customer city under Order, aircraft model under Flight).
**Level 1:** 6 columns, including the linking column (teacher id, customer id or aircraft id) and a `three` column.

## join-rows (S05)

Decides how many rows an inner join and a left join return.

**Inputs.** `customers`: 2 to 5 names from Amira, Bilal, Chen, Dana, Eli. `orders`: 2 to 8 of `{ label: "o1", customer }`, `customer` a name in `customers` or `"none"`.

**Model.** Inner rows = orders whose customer is not `none`. Left rows (customers on the left) = inner rows + customers with no order.

**View.** `facts`: "Left table": "Customers"; "Matched on": "the order's customer". `strips`: "Customers" (`label` name), "Orders" (`label` "o1", `sub` customer or "none"). `dials`: `inner` "Inner join rows", `left` "Left join rows"; min 0, max 20, start 20.

**Answer** `{"inner":n,"left":m}`. Ask: "Join Customers to Orders. Set the row count of the inner join and the left join."

**Worked example.** Amira, Bilal, Chen, Dana; o1 Amira, o2 Amira, o3 Chen, o4 none: inner 3, left 5.

**Seed varies** customers, orders and who owns them.
**Boundary** (`jr-all-matched`): every customer has an order, so both counts are equal.
**Tempting mistake** (`jr-one-row-per-customer`): answering left = number of customers (4 in the example).
**Level 1:** a customer with 3 or more orders, at least two customers with none, and an order with no customer.

## engine-read (S06)

Decides which places a lookup reads, in order. One `mark` part `{ label: "Read, in order", ordered: true }`.

**Inputs.** `engine`: `btree` or `lsm`. `key`: 1 to 99.
- btree: `pages`: `root`, two inner pages, four leaves, each `{ tile, lo, hi }`; ranges split evenly and do not overlap.
- lsm: `memtable`: keys held; `files`: 3, newest first, each `{ tile, filter: "no" | "maybe", keys, deleted }`. `filter: "no"` means the key is in neither list.

**Model** (simplified). B-tree: root, the inner page whose range holds the key, the leaf whose range holds it. LSM: the memtable is always read. Then each file from newest: skipped if its filter says no, else read. Stop after the first place that holds the key as a value or a deletion entry.

**View.** `facts`: Engine; "Look up": "key {key}"; for lsm also "Memtable": "holds 3, 9" and "File 3 (newest)", "File 2", "File 1": "filter says no" or "filter says maybe; holds 2, 8" or "...; holds 7 as deleted". `items`: btree "Root", "Inner 1-40", "Leaf 41-60"; lsm "Memtable", "File 3", "File 2", "File 1". `parts` as above.

**Answer** `{"parts":[["root","in2","lf3"]]}`. Ask: "Tap what this lookup reads, in order, until it has its answer."

**Worked examples.** btree, leaves 1-20, 21-40, 41-60, 61-80, key 57: root, Inner 41-80, Leaf 41-60. lsm, key 7: memtable 3, 9; file 3 no; file 2 maybe (2, 8); file 1 maybe (7, 12): `["mem","f2","f1"]`.

**Seed varies** engine, ranges or contents, filters and the key. Item ids are `root`, `in1`, `in2`, `lf1` to `lf4`, `mem`, `f3`, `f2`, `f1`.
**Boundary** (`er-deleted-on-top`): a newer file holds the key as deleted and an older one holds a value: stop at the deletion.
**Tempting mistake** (`er-read-everything`): reading a file whose filter says no, or reading on past the first hit.
**Level 1:** btree: the key is the first or last of its leaf range. lsm: at least one file says maybe without holding the key, and one says no.

## engine-write (S06)

Decides what a batch of writes does to the disk in each engine.

**Inputs.** `writes` (4 to 40), `memtableHolds` (3 to 10).

**Model** (simplified). Every write changes a different key, each on its own B-tree leaf page. B-tree page writes = `writes`. The memory table starts empty; each time it holds `memtableHolds` writes it becomes a new file: files = `writes // memtableHolds`, left in memory = `writes % memtableHolds`. Log appends are not counted. Old files are never changed.

**View.** `facts`: "Writes": "{writes}, each to a different key and leaf page"; "Memory table": "written out when it holds {memtableHolds}"; "Not counted": "log appends". `dials`: `pages` "B-tree page writes", `files` "New LSM files", `left` "Left in memory"; min 0, max 60, start 50.

**Answer** `{"pages":n,"files":f,"left":r}`. Ask: "After these writes, set the B-tree's page writes and the LSM-tree's files and leftovers."

**Worked example.** 17 writes, holds 5: 17, 3, 2.

**Seed varies** both numbers.
**Boundary** (`ew-exact-fill`): `writes` is a multiple of `memtableHolds`: nothing is left in memory.
**Tempting mistake** (`ew-round-up`): counting the part-full memory table as a file (4 in the example).
**Level 1:** `memtableHolds` changes and `writes` is one short of or one over a multiple.

## store-match (S07)

Decides which store family fits an access pattern. Bins: `kv` "Key-value", `doc` "Document", `col` "Column-family", `graph` "Graph".

**Inputs.** `items`: 4 to 6 of `{ id, label, text }` from the pool.

| Bin (rule) | Label | Text |
|---|---|---|
| kv (K522) | Login sessions | Each session is read and saved whole, found only by its session id. |
| kv | Feature switches | One value per switch name. Nothing is ever searched inside a value. |
| kv | Saved carts | A cart is fetched and saved whole by its cart id, never queried inside. |
| kv | Short links | A short code is looked up to get its one web address. |
| doc (K523) | Product catalog | Products have differing nested fields, and shoppers search by several. |
| doc | Articles | Each page holds its tags and notes; pages are found by author or tag. |
| doc | Clinic forms | Forms differ in shape and are searched by fields inside them. |
| doc | Shop listings | Nested hours and branches, filtered by city and by category. |
| col (K524) | Sensor readings | Huge sparse rows; a read takes one group of columns for many readings. |
| col | Click history | Very wide rows per user; a query reads just one group of columns. |
| col | Meter data | Billions of mostly empty rows, scanned one column group at a time. |
| graph (K525) | Fraud rings | Follow shared cards and phones between accounts, any number of steps out. |
| graph | Friend ideas | Walk from a person to friends of friends and further. |
| graph | Supplier risk | Find every product that depends, directly or not, on one supplier. |

**View.** `facts` and `items` from `items`; `bins` as above. Ask: "Pick the store family that fits how each set of data is used."

**Worked example.** Login sessions, Product catalog, Meter data, Fraud rings: `kv`, `doc`, `col`, `graph`.

**Seed varies** items and order; at least 3 bins per case.
**Boundary** (`sm-by-id-or-by-field`): a whole value fetched by id (Saved carts) beside records searched by fields (Product catalog).
**Tempting mistake** (`sm-relation-so-graph`): choosing by a word in the name, such as putting Shop listings in Graph or Saved carts in Document.
**Level 1:** 6 items, with at least one `kv` and one `doc` item.

## wal-commit (S08)

Decides what happens in order, and whether the change survives a crash.

**Inputs.** `mode`: `sync` or `async`. `changeMs` (1 to 3), `flushMs`, `pageMs`, `crashMs`. All integers; `flushMs`, `pageMs` > `changeMs`; `flushMs` differs from `pageMs`; `crashMs` > `changeMs` and differs from every step's time.

**Model** (simplified). A step happens at its time, and only before the crash. The change in memory is at `changeMs`. The log flush is at `min(flushMs, pageMs)`: the page writer must flush the log first (K526). The data page is written at `pageMs`, listed after the flush. The reply reaches the client 2 ms after the server may report success: flush time + 2 in `sync`, `changeMs` + 2 in `async`. After the crash, recovery replays the log, always. The row reads new if the flush happened, else old.

**View.** `facts`: "Commit mode": "synchronous" or "asynchronous"; "Reply takes": "2 ms to reach the client". `strips`: "Planned, in ms": "Change in memory", "Log flush due", "Page writer due", "Power fails", each with `sub` its time. `tiles` (piece): `change` "Change in memory" (cache), `flush` "Flush log to disk" (store), `ok` "Client told saved" (client), `page` "Write data page" (database), `crash` "Power fails" (clock), `redo` "Replay the log" (worker), `new` "Row reads new" (database), `old` "Row reads old" (database). Unused tiles stay out.

**Answer.** The steps that happen, by time, then `crash`, `redo`, then `new` or `old`. Ask: "Put what happens in order, through the restart, and end with what the row reads."

**Worked examples.**
1. sync, change 1, flush 6, page 20, crash 12: `["change","flush","ok","crash","redo","new"]`.
2. sync, change 1, flush 6, page 20, crash 7: `["change","flush","crash","redo","new"]`.
3. async, change 1, flush 9, page 20, crash 5: `["change","ok","crash","redo","old"]`.
4. async, change 1, flush 15, page 8, crash 30: `["change","ok","flush","page","crash","redo","new"]`.

**Seed varies** mode and all times. Mix `new` and `old`.
**Boundary** (`wc-saved-but-not-told`): example 2; and example 4, the page writer forcing the flush.
**Tempting mistake** (`wc-told-so-safe`): example 3 ending in `new`.
**Level 1:** either `mode` is `async`, or `pageMs` < `flushMs`; `crashMs` is 1 ms from a flush or reply time.

## Evidence

Pointers only; the wording of rules and cards is ours. All sources opened 2026-12-23.

| Rule | Source id, section | What to look for |
|---|---|---|
| K501 | pg-constraints, 5.5.4 | unique and not null |
| K502 | pg-constraints, 5.5.5 | values must match a row; null referencing values escape |
| K503 | pg-indexes-intro, 11.1 | whole-table scan without one; upkeep on changes |
| K504 | pg-btree, 65.1.4.1 | internal pages point a level down, leaf tuples to rows. The page count is ours |
| K505 | pg-index-usage, 11.12 | a one-page table is read straight through. Comparing page counts is our model |
| K506 to K509 | pg-glossary, the four terms | one definition each |
| K510 to K512 | pg-isolation, 13.2 | the four phenomena and the level table |
| K513 | pg-isolation, 13.2.1 and 13.2.2 | snapshot at query start; at the transaction's first statement |
| K514 | kent-normal-forms, 3 | the whole key and nothing but the key |
| K515 | kent-normal-forms, 3.1 | update, inconsistency and lost-fact problems; search of two records |
| K516, K517 | pg-joins, 7.2.1.1 | inner join and left outer join definitions |
| K518 | oneil-lsm, 3.2 | B-tree insert reads a leaf and writes it back; no batching. One write per update is our count |
| K519 | osdi06-bigtable, 4, 5.3, 5.4 | files are immutable; log then memtable; full memtable becomes a file |
| K520 | osdi06-bigtable, 5.3, 5.4 | merged view; deletion entries. Stopping at the first hit is our shortcut |
| K521 | osdi06-bigtable, 6, Bloom filters | asks whether a file might hold the data, to avoid disk reads |
| K522 to K525 | azure-data-models, the four store headings | data model and typical access pattern |
| K526 | pg-wal-intro, 28.3 | data files written only after the log is flushed |
| K527 | pg-wal-async, 28.4 | synchronous commit waits for the flush |
| K528 | pg-wal-config, 28.5 | checkpoint and redo starting point |
| K529 | pg-wal-async, 28.4 | risk window: loss, not corruption |
