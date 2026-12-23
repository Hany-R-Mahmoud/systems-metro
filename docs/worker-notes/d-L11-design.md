# Line 11, Security Line: family designs

Rules are in `content/knowledge/L11.json` (K1101 to K1133). All nine stations are written; line 11 has no `rush-hour` station. No title or goal needed correcting.

| Station | Families (step order) | Template |
|---|---|---|
| S01 | `access-verdict`, `role-grants` | sort, mark |
| S02 | `hash-match`, `crack-cost` | mark, dial |
| S03 | `logout-effect`, `revoke-window` | sort, dial |
| S04 | `token-verdict` | mark |
| S05 | `code-flow` | trace |
| S06 | `id-token-walk` | trace |
| S07 | `exposed-spots`, `key-reach` | mark, sort |
| S08 | `attack-stop`, `csrf-lands` | sort, mark |
| S09 | `secret-reach`, `grant-trim` | sort, mark |

Split: writer 1 takes S01 to S04 (7 families), writer 2 takes S05 to S09 (8).

The cause steps of S02 and S03 are left out (they wait for the owner). Do not add them.

## For every family

- `generate(seed, tag, level = 0)`. No `view.replay`. No family needs `accepts` or `judge`.
- A case `note` says what the case tests, never the answer. `ask` never states the deciding rule.
- Simplifications and starting states go in `facts`, `strips` or the `ask`, as given per family.
- Order `cases.json` so the first case is a plain one, not the boundary (then no `first` is needed in the station file).
- Tile, item and node labels at most 18 characters (12 on diagrams of 7 or more nodes). Fact values may be sentences. At most 6 facts.
- A dial's `start` comes from `board.start` and never equals the answer.
- Display strings that need wording (a list of names, "yes"/"no") are put in `board` by `generate` and hand-written cases, and `solve` and the oracle ignore `board`.
- "Level 1" below is the line for `family.json` `levels`.

## Where each rule comes from

| Rules | Source, section heading | Pointer |
|---|---|---|
| K1101 | aws-iam-eval, Policy evaluation logic | authenticate first, then evaluate policies |
| K1102, K1103 | rfc9110, 15.5.2 and 15.5.4 | lacking valid credentials; understood but refused |
| K1104 | k8s-rbac, Role and ClusterRole | permissions are additive, no deny rules |
| K1105 | rfc9106, 3.1 | salt should be unique per password |
| K1106 | rfc8018, 4.1 | precomputed dictionary keys become impractical; separate search per salt |
| K1107 | rfc8018, 4.2 | iteration count raises cost of each trial |
| K1108 | rfc8018, 5.2 | derived value is computed from password, salt, count; login recheck is our application of it |
| K1109 | rfc6265, 8.4 | cookie holds an identifier, state stays on the server |
| K1110 | rfc7009, 3 | self-contained needs backend check or short lifetime |
| K1111 | rfc7519, 7.2 | any failed validation step rejects the token |
| K1112 | rfc8725, 3.1 | caller fixes the allowed algorithms |
| K1113, K1114 | rfc7519, 4.1.4 and 4.1.3 | now must be before exp, small leeway; audience must include receiver |
| K1115 to K1117 | rfc6749, 4.1, 4.1.2.1, 4.1.2 | steps A to E; no redirect to a bad address; code short-lived, single use |
| K1118 | rfc6749, 6 | refresh grant at the token endpoint; refused means a new authorization |
| K1119 | oidc-core, 3.1.3.3 | token response includes the ID token |
| K1120 to K1122 | oidc-core, 3.1.3.7, 5.4, 5.3.2 | ID token checks; scope claims from UserInfo; `sub` must match |
| K1123 | rfc8446, 1 | secure channel between two peers |
| K1124 | aws-alb-https, page title heading | balancer ends TLS and decrypts |
| K1125 | aws-db-encryption, Client-side and server-side encryption | at rest is transparent; client side hides from the database |
| K1126 | aws-encryption-sdk, Envelope encryption | data key per message; any wrapping key that has a copy |
| K1127, K1128 | django-security, SQL injection and XSS headings | parameters apart from SQL; template escaping |
| K1129 | django-csrf, How it works | token required except GET, HEAD, OPTIONS, TRACE |
| K1130 | mdn-set-cookie, Attributes (SameSite) | Strict, Lax (top-level and safe method), None |
| K1131 | aws-iam-best, Apply least-privilege permissions | only what the task needs |
| K1132, K1133 | k8s-secrets, two headings in the rules | creating a workload that uses a secret reveals it; base64 manifests in repositories |

## S01

### `access-verdict` (sort; K1101, K1102, K1103)
- Decide: the answer the service gives to each request.
- Ask: "Every action needs a login. Sort each request by the answer it gets."
- Case: `roles` {role: [actions]}; `people` `[{name, role, login}]` with `login` `valid`, `expired` or `none`; `requests` `[{id, who, action}]` (4 to 8).
- Method: `login != valid` gives `401`; else action not in the role's list gives `403`; else `ok`.
- View: facts per role ("Editor may": "read, edit") and per person ("Ben": "editor, login expired"; "Cy": "no login sent"), up to 3 of each. Items `{id, label: "Ben: edit"}`. Bins `401` "401 answer", `403` "403 answer", `ok` "Allowed".
- Answer: `{requestId: binId}`.
- Example: viewer: read; editor: read, edit. Ana viewer valid, Ben editor expired, Cy no login. r1 Ana read, r2 Ana edit, r3 Ben edit, r4 Cy read → `{r1: "ok", r2: "403", r3: "401", r4: "401"}`.
- Seed varies: roles, people, their login states, requests. Every bin gets at least one request.
- Boundary: an expired login whose role would allow the action (401). Tempting mistake: 401 for a valid login that lacks the permission.
- Level 1: at least two people's logins are not valid, and one of them holds the most powerful role.

### `role-grants` (mark; K1104)
- Decide: the full set of actions a user can do.
- Ask: "Tap everything this user can do."
- Case: `roles` {role: [actions]} (3 or 4), `user`, `held` [role names] (0 to 3), `actions` `[{id, label}]` (5 to 8).
- Method: ids of actions that appear in any held role.
- View: one fact per role, then "Ana holds": "Editor, Auditor" (or "no role"). Items from `actions`.
- Answer: list of action ids, compared as a set; may be empty.
- Example: Reader: read posts. Editor: read posts, edit posts. Auditor: read bills, read logs. Admin: delete posts, refund bills. Ana holds Editor, Auditor → read-posts, edit-posts, read-bills, read-logs.
- Seed varies: roles, their actions, which are held. Most cases include a role that is not held.
- Boundary: no role held (nothing). Tempting mistake: dropping `edit posts` because the second role is a read-only one.
- Level 1: the held roles overlap, and a role that is not held has the most impressive name and actions.

## S02

### `hash-match` (mark; K1105, K1108)
- Decide: which rows of a stolen table show the same stored hash as one row.
- Ask: "Tap every account whose stored hash is the same as {$.target.name}'s."
- Case: `target` `{name, password, salt}`; `rows` `[{id, name, password, salt}]` (4 to 8, the target not among them). `salt` may be the text `none`. One hash function and one cost for all rows.
- Method: ids with the same password and the same salt as the target.
- View: facts "Ana's row": "password tea42, salt q7"; "Stored value": "a hash of password and salt, same cost in every row"; "Passwords": "shown for this game; a real table has none". Items `{id, label: "Bo: tea42, k2"}` (names up to 4 letters, passwords up to 6, salts 2).
- Answer: list of ids, set; may be empty.
- Example: Ana tea42 q7. Bo tea42 k2, Cy tea42 q7, Dee moss9 q7, Eve tea42 none → `["cy"]`.
- Seed varies: names, passwords, salts, and whether rows share a salt, have none, or have their own. About one case in four has an empty answer.
- Boundary: every row has its own salt although several share the password (nothing). Tempting mistake: marking rows by password alone.
- Level 1: eight rows, each sharing the password or the salt with the target.

### `crack-cost` (dial; K1106, K1107)
- Decide: how much work a thief needs to try a whole word list on every account.
- Ask: "The thief tries the whole word list on every account. Set the hashes needed and the time."
- Case: `words` (6000, 12000, 18000, 30000 or 60000), `accounts` (1, 2, 5, 10, 20), `salts` `each`, `one` or `none`, `rate` hashes a second (10, 20, 50, 100), `board.start`.
- Method: `hashes = words * accounts` if `salts == each`, else `words`. `minutes = hashes / rate / 60`. Answer `thousands = hashes / 1000`, `minutes`. All are whole numbers for these values.
- View: facts "Word list": "6000 guesses"; "Accounts": "20"; "Salts": "one per account", "one for all" or "none"; "Thief's speed": "100 hashes a second"; "Ready-made table": "none". Dials `thousands` "Thousand hashes" (0 to 1200, step 6), `minutes` "Minutes" (0 to 2000, step 1).
- Answer: `{thousands, minutes}`.
- Example: 6000 words, 20 accounts, salt each, 100 a second → `{thousands: 120, minutes: 20}`. With one salt for all: `{6, 1}`.
- Seed varies: all four inputs.
- Boundary: one account (salt changes nothing). Tempting mistake: forgetting to multiply by the accounts.
- Level 1: a mixed table: `salts` is `mixed` with `own` accounts that have their own salt and the rest sharing one (`own < accounts`); `hashes = words * (own + 1)`. Show both counts in the Salts fact.

## S03

### `logout-effect` (sort; K1109, K1110, K1113)
- Decide: which stolen copies of a credential the API still accepts.
- Ask: "A thief holds these copies, all made before anyone signed out. Sort them."
- Case: `now` (minute), `denyList` (yes or no), `signedOut` [names], `copies` `[{id, who, kind: "session" | "token", ends}]` (4 to 7; `ends` for tokens only).
- Method: a session is accepted iff `who` is not in `signedOut`. A token is accepted iff `now < ends` and not (`denyList` and `who` in `signedOut`). Sessions have no other expiry here.
- View: facts "Time now": "minute 30"; "Signed out": "Ana, Cy"; "Sign-out does": "deletes that user's server sessions"; "API checks tokens": "signature and end time", plus "and a list of signed-out users" when `denyList`. Items "Ana session ID", "Ana token to 45" (names up to 3 letters, minutes under 100). Bins `in` "Still accepted", `out` "Refused".
- Answer: `{copyId: "in" | "out"}`.
- Example: now 30, signed out Ana, no list: Ana session, Ana token to 45, Bo session, Bo token to 20 → out, in, in, out. With the list, Ana's token is out.
- Seed varies: time, who signed out, the list, the copies. Both bins used.
- Boundary: a token ending exactly now (refused). Tempting mistake: refusing a signed-out user's token when there is no list.
- Level 1: the list names only some of the signed-out users (case field `listed`; a token is refused by the list only if `who` is in `listed`).

### `revoke-window` (dial; K1109, K1110, K1118)
- Decide: for how long after a block a stolen credential still works.
- Ask: "A thief copies the newest credential. Set how many minutes after the block it still works."
- Case: `kind` `session`, `token` or `token-list`; `life` minutes; `blockedAt` minute; `board.start`.
- Method: `session` and `token-list` give 0. `token`: the app got its first token at minute 0 and a new one each time one ends; from the block on it gets none (a block at a renewal minute comes first). Answer `(life - blockedAt % life) % life`.
- View: facts "Credential": "session ID" or "signed token, lasts 15 min"; "First one": "minute 0, renewed as it ends"; "Blocked at": "minute 37"; "The block": "deletes sessions and stops renewals"; "API checks": "server record", "signature and end time" or "and a list of blocked users". Dial `minutes` "Minutes it works" (0 to 120).
- Answer: `{minutes}`.
- Example: token, life 15, blocked at 37 → 8. Session → 0.
- Seed varies: kind, lifetime, block minute.
- Boundary: blocked exactly at a renewal minute (0). Tempting mistake: the whole lifetime, or 0 for a plain token.
- Level 1: the first token is issued at minute `first` (not 0) and renewals count from it.

## S04

### `token-verdict` (mark; K1111 to K1114)
- Decide: which checks a token fails.
- Ask: "Tap every check this token fails. If it fails none, switch on Accept."
- Case: `api` name, `trustedKey`, `now` (minute of the hour), `leeway` (minutes), `token` `{alg, key, edited: null | "audience" | "expiry" | "user", aud, ends}`.
- Method: `signature` fails iff `alg != "RS256"` or `key != trustedKey` or `edited`. `expiry` fails iff `now >= ends + leeway`. `audience` fails iff `aud != api`. `accept` is true iff nothing fails.
- View: facts "This API": "orders; trusts RS256 with key K1"; "Time now": "12:00, slack 0 min"; "Signed with": "RS256, key K1"; "Since signing": "unchanged" or "audience edited"; "Token is for": "orders"; "Token ends": "12:05". Items `signature` "Signature" (lock), `expiry` "End time" (clock), `audience` "Audience" (service). Flag `accept` "API accepts it".
- Answer: `{parts: [[failed ids]], flags: {accept}}`.
- Example: this API orders, K1, 12:00, slack 0; token RS256 K1 unchanged, for billing, ends 12:05 → `[["audience"]]`, accept false.
- Seed varies: which checks fail (none, one or several), the reason for a signature failure (`none` or `HS256` algorithm, other key, edit), times.
- Boundary: ends exactly now with no slack (fails). Tempting mistake: accepting a well-signed token meant for another API.
- Level 1: slack of 1 to 5 minutes and an end time within 5 minutes of now, on either side.

## S05

### `code-flow` (trace; K1115 to K1118)
- Decide: every hop from the user's click to the answer on screen.
- Ask: "Move the request hop by hop until the user gets an answer on screen."
- Case: `what` (`photos`, `calendar`, `contacts`), `holds` `nothing`, `token`, `ended-refresh` or `ended`; `address` `known` or `unknown`; `user` `allows` or `refuses`; `code` `fresh`, `used` or `expired`.
- Diagram: `browser` (client, "Browser"), `app` (service, "App server"), `auth` (gateway, "Auth server"), `api` (service, "{what} API"). Links browser-app, browser-auth, app-auth, app-api. Start `browser`.
- Method:
  - `token`: browser, app, api, app, browser.
  - `ended-refresh`: browser, app, auth, app, api, app, browser.
  - `nothing` or `ended`: browser, app, browser, auth, then:
    - `address == unknown`: browser (the server shows an error; no return to the app). Stop.
    - `user == refuses`: browser, app, browser. Stop.
    - else browser, app, auth, app, then `code != fresh`: browser; `fresh`: api, app, browser.
- View: facts "The app holds": "no token", "a token that still works", "an ended token and a refresh token" or "an ended token only"; "Return address": "on the server's list" or "not on the list"; "The user will": "allow" or "refuse"; "The code arrives": "fresh", "already used" or "after its time". The ask or a fact says the app reads a token's end time before calling.
- Answer: list of node ids, `browser` first.
- Example: nothing, known, allows, fresh → browser, app, browser, auth, browser, app, auth, app, api, app, browser.
- Seed varies: all five inputs.
- Boundary: a token that still works (no visit to the auth server). Tempting mistake: going back to the app when the return address is unknown.
- Level 1: `holds` `ended-refused` (ended token, refresh token refused): browser, app, auth, app, browser, auth, browser, app, auth, app, api, app, browser for a full success; the refuse, address and code branches apply from the second visit.

## S06

### `id-token-walk` (trace with flags; K1119 to K1122)
- Decide: the calls needed to finish a sign-in, and what the app may trust.
- Ask: "Finish the sign-in with no call you don't need. The page wants the user's {$.needs}."
- Case: `clientId`, `issuer`, `now`, `nonce` (sent), `idToken` `{iss, aud, ends, nonce, sub, carries}` (`carries` lists `name`, `email`), `needs` `name` or `email`, `infoSub`.
- Diagram: `browser` (client, "Browser"), `app` (service, "App"), `auth` (gateway, "Provider"), `info` (service, "UserInfo"). Links browser-app, app-auth, app-info. Start `app` (it already holds the code; the app asked for the openid, profile and email scopes; the signature is good).
- Method: `valid` = `iss == issuer` and `aud == clientId` and `now < ends` and token nonce equals sent. Path app, auth, app; if `valid` and `needs` not in `carries`: info, app; then browser. `signedIn = valid`. `shown = valid` and (`needs` in `carries` or `infoSub == sub`).
- View: facts "The app": "client ID shop, sent nonce n7"; "Provider": "id.example, time now 12:00"; "ID token from": "id.example, for shop"; "ID token": "ends 12:05, nonce n7"; "It holds": "user u42" plus "and name"; "UserInfo returns": "user u42". Flags `signedIn` "Signed in", `shown` "Detail is shown".
- Answer: `{parts: [[path]], flags: {signedIn, shown}}`.
- Example: all matching, holds only u42, needs name, UserInfo u42 → app, auth, app, info, app, browser; true, true. Wrong nonce → app, auth, app, browser; false, false. UserInfo u99 → path with info; true, false.
- Seed varies: which ID token check fails (none or one), what it carries, what is needed, the UserInfo user, names.
- Boundary: ID token ending exactly now (refused). Tempting mistake: showing UserInfo data that names a different user.
- Level 1: near misses: audience `shop-admin` for client `shop`, end time equal to now, nonce differing by one character.

## S07

### `exposed-spots` (mark; K1123 to K1125)
- Decide: where a thief can read a value.
- Ask: "A thief can reach every spot below. Tap each one where the {$.value} can be read."
- Case: `value` (`card number`, `ID number`, `health note`), booleans `tlsUser`, `tlsInner`, `tlsDb`, `disk`, `export`, `field` (the app encrypts the value before storing it).
- Path: user → balancer → app → database. The balancer ends HTTPS. A nightly export reads the database into a file with its own encryption setting.
- Method, readable iff: `wire-user`: not `tlsUser`. `balancer`: always. `wire-inner`: not `tlsInner`. `wire-db`: not `tlsDb` and not `field`. `db-login`: not `field`. `disk`: not `disk` and not `field`. `export`: not `export` and not `field`.
- View: facts "User to balancer": "TLS" or "plain"; "Balancer to app": same; "App to database": same; "Database disk": "encrypted" or "not"; "Export file": same; "App encrypts it": "before storing" or "no". Items "User to balancer", "Inside balancer", "Balancer to app", "App to database", "Database login", "Database disk", "Export file".
- Answer: list of ids, set.
- Example: TLS user yes, inner no, db yes; disk yes; export no; field no → balancer, wire-inner, db-login, export.
- Seed varies: the six switches and the value name.
- Boundary: everything switched on (only inside the balancer). Tempting mistake: leaving out the database login because the disk is encrypted.
- Level 1: same.

### `key-reach` (sort; K1126)
- Decide: which files open after keys are lost or stolen.
- Ask: by `event.type`: `deleted` "These wrapping keys are gone. Which files can still be opened?"; `stolen` "A thief has every stored file and these keys. Which can they open?"; `data-key` "A thief has every stored file and one file's plain data key. Which can they open?"
- Case: `files` `[{id, name, keys: ["A", "B"]}]` (4 to 8; wrapping keys A, B, C), `event` `{type, keys}` or `{type: "data-key", file}`. Each file has its own data key, stored with it once per listed wrapping key.
- Method: `deleted`: opens iff a listed key is not in `event.keys`. `stolen`: opens iff a listed key is in `event.keys`. `data-key`: only `event.file`.
- View: items "Invoice 1: A+B"; facts "Stored with a file": "its data key, locked by each key named"; "Event": put in `board`. Bins `open` "Can be opened", `shut` "Stays shut". The ask is put in the case by `generate`.
- Answer: `{fileId: "open" | "shut"}`.
- Example: F1 A, F2 B, F3 A+B, F4 C; A deleted → shut, open, open, open. A stolen → open, shut, open, shut.
- Seed varies: files, key sets, event.
- Boundary: a file locked under both keys when one is lost. Tempting mistake: thinking such a file needs both.
- Level 1: two of the three wrapping keys are lost or stolen.

## S08

### `attack-stop` (sort; K1127 to K1129)
- Decide: which defence stops each concrete attack.
- Ask: "Put each attack on the defence that stops it."
- Case: `attacks` `[{id: "a", text}]` (4 to 6, ids a to f, at least one per bin), texts from a pool in `solve.js`; `replay` says "fixed".
- Method: the text says where the input ends up or who sends the request. Inside a database command → `param`. Run or drawn as part of a page other people see → `escape`. Another site makes the signed-in browser send a change → `token`. The oracle keys its own table on the exact text.
- Pool (at least 6 each): param: a quote in a product search returns every row; text typed as a username removes the password test; extra words in an order number list other customers' orders; a city filter makes a delete remove other rows; a coupon code makes the price query match every coupon; an API field with SQL words changes every account. escape: a review holding a script tag runs for each reader; a display name draws a fake login box for others; a crafted search link makes the results page run script; a ticket subject runs script when staff open the list; a profile bio runs code for each visitor; an error page prints a path that holds a script. token: another site auto-submits a form that changes your email; a page elsewhere posts a money transfer while your bank is open; a hidden form on a forum makes you follow an account; a button on another site posts "delete project" with your cookie; a game site posts a password change to a shop you use; a web mail page submits a new delivery address to your store.
- View: facts "Attack A": the text, and so on; items "Attack A"; bins `param` "Bound parameter", `escape` "Escape on output", `token` "CSRF token".
- Answer: `{attackId: binId}`.
- Example: a: review script; b: coupon code; c: auto-submitted email form; d: crafted search link → escape, param, token, escape.
- Boundary: the crafted link (comes from outside, but the script runs inside the site: escape). Tempting mistake: `token` for that link.
- Level 1: six attacks, always with the crafted search link.

### `csrf-lands` (mark; K1129, K1130)
- Decide: which forged requests move money.
- Ask: "You are signed in to the bank. Another site sends these. Tap each one that moves money."
- Case: `cookie` `Strict`, `Lax` or `None`; `token` (POST needs it, yes or no); `getPays` (yes or no); `requests` [ids] (4 to 6 of the pool).
- Pool: `link` "Link to /pay" (GET, whole page); `get-form` "GET form to /pay" (GET, whole page); `image` "Hidden image" (GET, part of a page); `frame` "Hidden iframe" (GET, part of a page); `post-form` "Auto-sent POST" (POST, whole page); `script` "Background POST" (POST, script that asks to send cookies).
- Method: cookie sent: `None` all; `Lax` only `link` and `get-form`; `Strict` none. A sent GET moves money iff `getPays`. A sent POST moves money iff not `token`.
- View: facts "Session cookie": "SameSite=Lax; Secure"; "CSRF token": "checked on POST" or "not checked"; "GET /pay": "also moves money" or "only shows a page"; "POST /pay": "moves money"; "Browser": "sends None cookies across sites".
- Answer: list of ids, set; may be empty.
- Example: Lax, token yes, getPays yes, all six → link, get-form. None, token no, getPays no → post-form, script.
- Seed varies: the three settings and which requests are shown.
- Boundary: a link under Lax. Tempting mistake: thinking the token also guards the GET link.
- Level 1: all six requests, cookie `Lax` or `None`.

## S09

### `secret-reach` (sort; K1132)
- Decide: how far a thief gets from one taken service.
- Ask: "The thief controls {$.takenLabel}. Sort what they can get into."
- Case: `nodes` `[{id, piece, label}]` (5 to 7), `holds` `[[from, to]]` (from holds a secret that opens to; no cycles), `taken` (an id).
- Method: every node reachable from `taken` along the arrows is `reach`, all others (but `taken`) are `no`.
- View: diagram of `nodes` with one-way links from `holds`, `taken` tagged "taken"; facts "An arrow means": "holds a secret that opens". Items are the other nodes. Bins `reach` "Thief gets in", `no` "Out of reach".
- Answer: `{nodeId: "reach" | "no"}`.
- Example: web→orders-db, web→config, config→payroll-db, report→payroll-db, report→mail; taken web → reach orders-db, config, payroll-db; no report, mail.
- Seed varies: names, arrows, which node is taken. Names: "Web shop", "Report job", "Image worker", "Mail service", "Config store", "Orders DB", "Payroll DB", "Backups", "Job queue".
- Boundary: the taken service holds no secret (nothing). Tempting mistake: stopping at the first hop, or counting a service that only shares a target.
- Level 1: the longest chain is at least three arrows.

### `grant-trim` (mark; K1131)
- Decide: which permissions to remove.
- Ask: "Tap every permission to take away so only what the code needs is left."
- Case: `calls` `[{verb, thing}]` (2 to 5; verbs `read`, `add`, `change`, `delete`), `grants` `[{id, verb, thing}]` (5 to 10, `verb` may be `all`). Every call has its own narrow grant in the list.
- Method: keep a grant iff `verb != "all"` and (verb, thing) is among the calls; the answer is all other grant ids.
- View: strip "What the code does": "reads products", "adds orders"; items "read products", "all on orders" (things up to 8 letters).
- Answer: list of ids, set; may be empty.
- Example: code reads products, adds orders, reads orders; grants read products, change products, read orders, add orders, delete orders, read payroll, all on orders → change products, delete orders, read payroll, all on orders.
- Seed varies: calls, extra grants, things.
- Boundary: an `all` grant on a thing the code does use (removed). Tempting mistake: keeping it.
- Level 1: one thing appears with three different verbs, only one or two of them used.

## Lead's additions (binding)
- `revoke-window`: "a block at a renewal minute comes first" is on the board in every case, as a fact or in the ask, not only in the boundary case.
- `code-flow`: "the app reads a token's end time before it calls" is on the board in every case. If the 13-stop path of level 1 does not fit the trace template at 390 px, make level 1 harder in a shorter way and say so.
- `id-token-walk`: "the code is already here" and "the signature is good" are on the board in every case.
- `exposed-spots`: rename the case booleans `disk` and `export` to `diskEncrypted` and `exportEncrypted`, because items have the same ids.
- `csrf-lands`: keep the "Browser" fact in every case, since real browsers may block these cookies.
- Split: writer a has S01 to S04, writer b has S05 to S09.
