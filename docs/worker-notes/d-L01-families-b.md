# L01 families, set b (loss-stall, tls-flight, push-channel, page-load)

`node tests/d/check.mjs --family <family>` passes for all four, views included: 11, 9, 8 and 10 cases, 200 seeds each. Keys were worked by hand and agree with the oracles.

## Changes to the design

| Family | Change | Why |
|---|---|---|
| `loss-stall` | Files are short names ("app", not "app.js"), used as id and label | Ids allow only letters, digits and hyphens |
| `tls-flight` | Tiles come from `board.tiles` in a fixed mixed order | Listed in flight order, the tray would give the answer away if the board keeps tile order |
| `push-channel` | Client strip reads "sends anytime" or "only listens"; proxy strip "holds replies" or "streams" | "sends too" left room to argue that a long poll can also send |
| `push-channel` | Names come from two pools, senders and listeners | A listen-only "Chat" would contradict its own name |
| `page-load` | Ask says the browser looks in its cache first | Without it, skipping the cache when there is no copy is also arguable |
| `page-load` | Fact label "CDN's address" (was "Address record") | Says whose address it is |

## For the station writer or reviewer

- `push-channel` relies on the game's own reading (try SSE, then long poll, then WebSocket; a long poll gets through a holding proxy). The S08 card has to say so.
- `page-load` needs the card to say that an age equal to the lifetime or TTL counts as out of date.
