# Data for Systems Metro

Everything the build starts from. Load these files as they are. The gold files are written by `../_writer/gen_gold.py`; rerun it only when the owner asks.

## Structure

| File | What it holds |
|---|---|
| `owner-words.md` | The owner's words (U1 to U14) and the writer's assumptions (A1 to A7) |
| `curriculum.json` | 13 lines and 114 stations: id, title, kind of play, goal; each line's colour and image name |
| `contract.md` | The build contract: who owns what, branches, content shapes, play templates, the Build Under Load model, colour tokens, originality rules |
| `knowledge-rules.json` | 12 gold rules (K1 to K12) in Game-Anything's knowledge format, each with its source, boundary and tempting mistake; plus `ruleSources` |

## Gold cases and answer keys

Each `cases/<family>.json` has `replay` (what a seeded generator varies) and `cases` (each with `id`, `tag`, `rules`, `ask` and its inputs). The answer for each case id is in `expected/<family>.json`.

| Family | Cases | Rules | Template | Notes |
|---|---|---|---|---|
| cache-aside | 8 | K1-K4 | `order` | Steps per operation and whether the item is cached at the end; write-through steps have no fixed order |
| ttl-fresh | 12 | K5 | `mark` | Includes the equal case, which is stale |
| lru-evict | 12 | K6 | `mark` | Exact LRU; each access loads the key on a miss |
| availability | 9 | K7-K8 | `dial` | Exact decimal strings; includes a case that meets its target exactly |
| rush-hour | 9 | K7-K12 | `build` | Two scenarios, nine builds; all values are example data |

50 cases in all. They are the pattern for every family the content lead writes.

## Sources of the gold rules

Each source was opened and read on 2026-12-23.

| Source | Used for |
|---|---|
| Microsoft, Azure Architecture Center, Cache-Aside pattern | K1, K2, K3 |
| Amazon Web Services, ElastiCache caching strategies | K2, K4 |
| IETF, RFC 9111 HTTP Caching, section 4.2 | K5 |
| Redis documentation, Key eviction | K6 |
| Amazon Web Services, Well-Architected Reliability Pillar, Availability | K7, K8 |
| This package's Build Under Load model (`contract.md` section 6) | K9 to K12 |

## Synthetic content

Everything under `cases/` and `expected/` is new material. Every number in `rush-hour` is example data for a simplified model and is labelled so in the game. Nothing in this folder comes from another course or repository.
