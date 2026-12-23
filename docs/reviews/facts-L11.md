# Line 11 fact review

Read 2026-12-23. Each source was opened again. Answers for all 15 families were worked by hand before `expected.json` was opened: every fixed case agrees.

Verdicts: 28 `OK`, 4 `WRONG` (K1104, K1121, K1128, K1130), 1 `UNSUPPORTED` (K1108), 0 `SECTION`.

## Rules

| Rule | Verdict | Evidence | Exact fix |
|---|---|---|---|
| K1101 | OK | The page authenticates first, then evaluates policies. | None |
| K1102 | OK | 15.5.2: 401 for missing valid credentials; the caller may repeat with new ones. | None |
| K1103 | OK | 15.5.4: understood but refused; insufficient credentials is one case. | None |
| K1104 | WRONG | The source says this of one system, whose permissions only add ("no deny rules"). The rule says it of all role systems. The line's own IAM source shows an explicit deny overriding an allow. | Statement: "Where roles only grant, a user may do whatever any role they hold grants, and nothing else. Some systems also have deny rules that override this." `boundary`: `simplified`. In `role-grants`, ask: "No role denies anything. Tap everything this user can do." |
| K1105 | OK | 3.1: salt is an input and should be unique per password. | None |
| K1106 | OK | 4.1: precomputing is made difficult; keys depend on each salt. | None |
| K1107 | OK | 4.2: the count raises the cost of each try; login time limits it. | None |
| K1108 | UNSUPPORTED | 5.2 only derives a key from password, salt and count. It says nothing about storing it or about a login comparing it. | New source `django-passwords-l11`, https://docs.djangoproject.com/en/5.2/topics/auth/passwords/ , section "How Django stores passwords" (algorithm, iterations, salt and hash are stored together; verifying uses them). Statement: "The stored value is computed from password, salt and iteration count, and kept with the salt and count. A login repeats it with the typed password and compares." |
| K1109 | OK | 8.4: the cookie holds an identifier used to look up server state. | None |
| K1110 | OK | 3: self-contained tokens need no call; early revocation needs a backend check, or use short lives. | None |
| K1111 | OK | 7.2: any failed step rejects the whole token. | None |
| K1112 | OK | 3.1: only the caller's chosen algorithms may be used. | None |
| K1113 | OK | 4.1.4: now must be before `exp`; small leeway allowed. | None |
| K1114 | OK | 4.1.3: a receiver not named in a present `aud` must reject. | None |
| K1115 | OK | 4.1: redirect, decision, code through the browser, exchange. | None |
| K1116 | OK | 4.1.2.1: refusals redirect back; a bad address or client id must not be redirected to. | None |
| K1117 | OK | 4.1.2: short life, one use, reuse denied. | None |
| K1118 | OK | 6: refresh goes to the token endpoint. A refused refresh gets an error; starting over follows from that, it is not written there. | None |
| K1119 | OK | 3.1.3.3: the response carries an ID token and an access token. | None |
| K1120 | OK | 3.1.3.7: issuer, audience, expiry and the sent nonce. Signature or TLS check is left out, under `simplified`. | None |
| K1121 | WRONG | 5.4 is right for scope-requested claims, but section 2 says an ID token may carry other claims. `id-carried` and `id-both-carried` rely on that, and no rule says it. | Statement: "In the code flow, profile and email details asked for by scope are returned by the UserInfo endpoint, called with the access token. An ID token may also carry some." |
| K1122 | OK | 5.3.2: `sub` must match exactly or the values are not used. | None |
| K1123 | OK | 1: confidentiality and integrity between the two ends. | None |
| K1124 | OK | The balancer ends the front connection and decrypts before sending on. | None |
| K1125 | OK | Server side decrypts on access; client side stays encrypted end to end. | None |
| K1126 | OK | "Envelope encryption": any wrapping key that can open one encrypted data key is enough. | None |
| K1127 | OK | SQL and parameters are defined apart. This covers values, which is what the rule says. | None |
| K1128 | WRONG | The same section says template escaping is not foolproof and gives an unquoted attribute that still runs script. "Escaping stops it" is only true when the escaping fits the place. | Statement: "Cross site scripting is stopped by escaping user text to suit the place in the page where it goes. Ordinary HTML escaping does not cover every place." |
| K1129 | OK | "How it works": methods other than GET, HEAD, OPTIONS, TRACE need the token. | None |
| K1130 | WRONG | Strict and Lax are right. "None always" leaves out that such a cookie must also be `Secure`. | Statement: "Cross-site, a SameSite Strict cookie is never sent, Lax only when the whole page navigates with a safe method such as GET. None adds no such limit but must be Secure." |
| K1131 | OK | Grant only needed actions on specific resources. | None |
| K1132 | OK | Read access, or running a pod that uses it, exposes the value. `simplified`. | None |
| K1133 | OK | Shared or committed manifests expose it; base64 is not encryption. | None |

## Card points

| Station, point | Problem | Exact fix |
|---|---|---|
| S01, 4 | Same overreach as K1104. | "Roles are bundles of permissions. Where roles only grant, a user may do all that any of their roles grants, and nothing else." |
| S02, 1 | "does not hand over the passwords" overstates: weak ones can be guessed. No card rule says it. | "A service stores a slow hash, not the password itself. A thief who takes the table still has to guess each password." |
| S02, 2 | "stored beside it" is in no rule on the card. | Fixed by the new K1108 statement. |
| S02, 4 | "a table prepared in advance is no use" is stronger than K1106 ("impractical"). | "With different salts, a thief has to repeat every guess for each account, and preparing a table in advance is not practical." |
| S03, 3 | "accepts it without asking the issuer" can read as accepts without checking; this card has no signature rule. | "Self-contained token: it says who you are and until when. The API checks it itself, without asking the issuer." |
| S06, 4 | Tells the player to call UserInfo even when the ID token already has the detail, which contradicts `id-carried`. | "Profile and email details not already in the ID token come from the UserInfo endpoint, called with the access token." |
| S08, 3 | Same as K1128. | "Cross site scripting: input runs as code in another person's page. Escape user text to suit the exact place in the page where it goes." |
| S08, 5 | Same as K1130. | "SameSite limits cross-site cookies: Strict never sends them, Lax only on a full-page GET-style visit, None sets no limit but needs Secure." |

## Cases

| Family, case | Problem | Exact fix |
|---|---|---|
| `key-reach`, all | "its own data key, locked by each key named" with labels like "A+B" can mean layered locks that need both keys, which gives other answers. | Fact: "its own data key; each key named locks its own copy of it". |
| `code-flow`, `cf-code-used`, `cf-code-late`, seeds with a bad code | The board does not say what the app does when the code is refused. Starting the flow again is also reasonable and gives a longer path. | Values of "The code arrives": "already used; the app then shows an error", "after its time; the app then shows an error". |
| `logout-effect`, `logout-03` and every token item | "Dee token to 40" at minute 40 reads as still valid through 40. | Item labels: "Dee token, ends 40". |
| `crack-cost`, one salt or none | "tries the whole word list on every account" suggests words times accounts; only "needed" says otherwise. | Ask: "The thief wants every word checked for every account. Set the fewest hashes needed and the time." |
| `exposed-spots`, all | "before storing it" does not plainly say the value is already encrypted on the app to database hop. | Value: "before sending it to the database". |
| `sr-no-secret`, `gt-already-tight`, `token-01`, `hash-01`, `as-four` | The `note` gives away all or part of the answer (lead C point 3). Only the stub screen shows notes. | "Boundary: the taken part", "Boundary: the grant list", "Tempting mistake: a good signature", "Tempting mistake: the password", "Two kinds of input and another site". |

## Station titles and goals

All nine titles and goals are accurate.
