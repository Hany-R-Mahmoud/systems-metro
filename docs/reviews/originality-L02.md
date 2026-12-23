# Originality review, line L02

## What was checked

- 163 sentences: 62 in 31 rule statements, 31 misconceptions, 70 on the cards of L02-S01 to S09.
- 102 family lines from the 11 families: 11 asks, 23 notes, 68 situation texts. Short labels were read too.
- Total checked: 265 sentences and lines, plus 9 card diagrams.
- All 12 sources in `content/knowledge/L02.json` were opened.

## Result

25 flags. Only K227 has a run of 7 or more shared words. The others follow the source's sentence frame with words swapped. "Mild" marks a short fact with few natural wordings.

The "too close to" column gives a pointer and describes the match. It quotes the source only once (K227).

| # | Where | Our text | Too close to | Replacement |
|---|---|---|---|---|
| 1 | K202 statement, sentence 1 | POST hands data to the target to handle by the target's own rules. | RFC 9110 §9.3.3, first sentence: target processes the enclosed data by its own rules. | What a POST does with your data is up to whatever lives at that address. |
| 2 | K203 statement, sentence 1 | PUT asks the server to create or replace the state at the address the client names, using what the request carries. | RFC 9110 §9.3.4, first sentence: same order (asks, state, create or replace, what the request holds). | With PUT the client picks the address and sends the full item. Afterwards that address should hold exactly that, whether or not anything was there before. |
| 3 | K205 statement, sentence 1 (mild) | The first digit of a status code gives its class. | RFC 9110 §15, the sentence on what the first digit defines: one verb swapped. | To learn which family a status code belongs to, look at its leading digit. |
| 4 | K206 statement | 2xx means the request was received, understood and accepted. 3xx means the client has something more to do to finish it, such as going to another address or using the copy it already holds. | RFC 9110 §15, the 2xx and 3xx list lines: same three verbs in order, same "more to do" frame. | A 2xx answer says the server got your request, could make sense of it and took it on. A 3xx answer leaves a step for the client, such as fetching from a new address or reusing its stored copy. |
| 5 | L02-S02 card, point 3 (mild) | 2xx: the request got through and was accepted. 3xx: there is something more to do to finish it. | Same lines as row 4. | 2xx: your request was taken on. 3xx: the next move is yours, such as a new address or your own stored copy. |
| 6 | K207 statement | 4xx means the client appears to be at fault. 5xx means the server knows it failed or is unable to carry out the request. | RFC 9110 §15.5 and §15.6, first sentences: synonym for synonym. | Read 4xx as a likely problem with what the client sent. With 5xx the server owns up: something went wrong on its side, or it cannot do this job. |
| 7 | L02-S02 card, point 5 | 5xx: the server knows it failed, or that it cannot do what was asked. | RFC 9110 §15.6, first sentence. | 5xx: the server owns up. Something broke on its side, or this is a job it cannot do. |
| 8 | K209 statement, sentences 1 and 2 | A method is idempotent when several identical requests are meant to have the same effect on the server as one. PUT, DELETE and the safe methods are; POST is not. | RFC 9110 §9.2.2, first paragraph: both sentences keep its definition and list, nearly in order. | Call a method idempotent when sending a request again is meant to change nothing beyond what the first copy changed. That holds for PUT, DELETE and every safe method, but not for POST. |
| 9 | L02-S03 card, point 3 | Idempotent: many identical requests are meant to leave the same effect as one. PUT, DELETE and GET are. | Same paragraph as row 8. | Idempotent: after the first copy, exact repeats are meant to change nothing more. PUT, DELETE and GET work this way. |
| 10 | K210 statement, sentence 2 (mild) | A particular patch can be written so that repeating it is harmless, but the method alone does not promise that. | RFC 5789 §2, the paragraph that starts after "neither safe nor idempotent": same "can be made so that" frame. | Some patches do no harm the second time, such as one that sets a title to a given value, yet nothing about PATCH itself guarantees it. |
| 11 | K211 statement, sentence 1 | If the connection fails before a reply is read, a client may resend an idempotent request on its own. | RFC 9110 §9.2.2, second paragraph, first sentence: failure before reading the reply, then automatic repeat. | Say the line drops and no answer arrives: the client may fire an idempotent request again without asking anyone. |
| 12 | K211 statement, sentence 2 | It should not do that with other requests unless it knows a repeat does no harm. | RFC 9110 §9.2.2, the "SHOULD NOT automatically retry" sentence: same should-not, unless-it-knows frame. | For anything else, it needs a good reason to believe that a second copy is harmless before sending one. |
| 13 | K214 statement | A cursor must be built on a column that is unique and ordered. With cursors a client cannot jump straight to an arbitrary page number. | Slack article, "Cursors", the first and third trade-off bullets. | Cursors only work if the sort column gives each row its own value and a fixed place in line. The price is that a client cannot leap to, say, the ninth page. |
| 14 | L02-S04 card, point 4 (mild) | A cursor needs a unique, ordered column, and it cannot jump straight to page 40. | Same bullets as row 13. | Cursors need a sort value that no two rows share, and they give up leaping straight to page 40. |
| 15 | K216 statement, sentence 2 | A rename counts as taking the old name away and adding a new one. | AIP-180, "Removing or renaming components", the note on renaming: same "rename equals remove plus add" frame. | To a client, a new name means the old one vanished and a stranger appeared. |
| 16 | K219 statement | A gRPC service is defined as a set of methods, each with its inputs and its return type, that another program can call remotely. | gRPC Core concepts, "Service definition", first sentence: same parts in nearly the same order. | In gRPC you first write down a service: the procedures other programs may run on it, what each one is given and what it hands back. |
| 17 | K225 statement, sentence 1 | A token bucket holds no more than its maximum and is refilled at a set rate; tokens beyond the maximum are discarded. | AWS page, "Request rate limiting", paragraph on automatic refill: same three claims and wording frame. | Picture a token bucket with a ceiling and a steady top-up: anything poured in past the ceiling is lost. |
| 18 | L02-S08 card, point 4 | Tokens that arrive when the bucket is full are thrown away, so quiet time is not saved up without end. | Same paragraph as row 17, the sentence on refills reaching a full bucket. | A full bucket wastes its top-ups, so however long you stay quiet, your next burst is no bigger than the bucket. |
| 19 | K226 statement, sentence 1 (mild) | Each request takes one token from the bucket. | AWS page, "Request rate limiting", second sentence: one verb swapped. | The price of one request is a single token. |
| 20 | L02-S08 card, point 3 (mild) | Each request takes one token. With no token left, the request is turned away. | Same sentence as row 19. | The price of a request is one token. When the bucket is empty, the request is turned away. |
| 21 | K227 statement | Status 429 says the caller has sent too many requests in a period of time. The reply may carry Retry-After to say how long to wait. | RFC 6585 §4: shares "has sent too many requests in a"; sentence 2 keeps the Retry-After frame. | A 429 answer means you have called too often lately. It may add a Retry-After header naming the pause before your next try. |
| 22 | K228 statement, sentences 1 and 2 | With polling your side asks again and again, so news waits for the next ask. With a webhook the other side sends a request when the state changes. | Paystack page, first paragraph: the paired "With webhooks" and "With polling" sentences, order reversed. | Polling is your side checking over and over, so it hears news only at its next check. A webhook turns this round: the side with the news calls you when something changes. |
| 23 | K230 statement | The receiver should answer 2xx quickly, before any slow work that could make the sender time out. | Stripe page, "Quickly return a 2xx response", first sentence: words swapped one for one. | Say 2xx first and do the heavy lifting afterwards, because a sender kept waiting may give up on the delivery. |
| 24 | K231 statement, sentence 2 | The receiver records the ids of events it has handled and does not handle a recorded one again. | Stripe page, "Handle duplicate events": record handled ids, then skip recorded ones. | To stay safe, the receiver keeps a list of finished event ids and checks it before acting, skipping anything already on it. |
| 25 | L02-S09 card, point 5 (mild) | The same event may arrive more than once, so keep the ids of the events you have handled. | Same section as row 24. | One event can show up twice. Check each id against your list of finished ones before you act. |

## Clean

- Rules K201, K204, K208, K212, K213, K215, K217, K218, K220, K221, K222, K223, K224, K229: no flag. All misconceptions: no flag.
- Family asks, notes, labels and situation texts: no flag. "Too many requests" and "Method not allowed" are standard status names.
- No course, publisher or real transit name or logo on any card, diagram or family text.
- No card diagram mirrors a source figure.

## Limits

- Figures were checked through page text only, not by looking at the images.
- Rule K5 (used by L02-S06) belongs to the gold line's knowledge file and was not checked here.
