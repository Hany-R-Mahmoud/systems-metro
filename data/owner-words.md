# Owner's words

The owner wrote in Egyptian Arabic on 2026-12-23. Each quote below is the owner's text as written; `…` marks words left out. The English line beside each quote is the writer's translation, not the owner's wording. Copy the Arabic quotes into `requirements.json` `userWords` under `[clarify reply]`, and quote them in each `user` requirement.

| ID | Owner's words | English |
|---|---|---|
| U1 | "من خلال تجربتنا في تحويل كتابين قبل كده إلى لعبة، عايزين نستفيد من التجربة اللي فاتت" | We turned two books into games before; use what that taught us. |
| U2 | "اللعبة ممكن تبقى مختلفة طبعا، افكار جديدة ممكن نستخدمها، كذلك الديزاين سيستم هيبقى مختلف، الاسيتس هتبقى محتاجة برومبت مستقل بيها" | The game can be different, with new ideas; the design system will be different; the assets need their own prompt. |
| U3 | "كله يتمحور حوالين فكرة اللعبة وازاي نعملها" | Everything centres on the game idea and how we make it. |
| U4 | "غير كده أنا موافق" | Apart from that, I agree. (Said after the writer's proposal: the five play ideas with Diagram Workshop as the core, Request Journey, and Build Under Load as each line's last station; the card of 3 to 6 points with a diagram; the reuse of the previous engine.) |
| U5 | "إحنا مش هنعمل تجربة أولى، ممكن نبدأ التنفيذ كله على بعضه" | No pilot; build the whole thing at once. |
| U6 | "الهدف إن أنا أتعلم وغيري يتعلم" | The goal: I learn, and others learn. |
| U7 | "أنا موافق إن إحنا ننفصل تمامًا عنهم وما ناخدش أي حاجة منهم عشان ما يحصلناش أي مشاكل مع الرخصة" | I agree we separate from them completely and take nothing from them, so we have no licence problems. |
| U8 | "أنت هتدّيني الvisual assets prompt وأنا هاعمل لها generate أيًا كان عددها" | You give me the visual assets prompt and I generate them, however many there are. |
| U9 | "هنستخدم Opus وOpus كقائد، وتحت Opus هيبقى في 4 Opus تانيين، وتحت … كل واحد من ال4 دُولة هيبقى في 5 Sonnet 5.6 على reasoning high" | Opus on top as lead; under it four more Opus; under each of the four, five Sonnet 5.6 at high reasoning. |
| U10 | "إحنا عايزين التنفيذ يبقى شباتر كتير parallel في نفس الوقت" | We want many parts built in parallel at the same time. |
| U11 | "ممكن تحمّل شوية على الsubscription والtoken consumption بس هيبقى التنفيذ أسرع بكتير" | It may load the subscription and token use, but the build will be much faster. |
| U12 | "توازي من الأول" | Parallel from the start. (Chosen over "foundation by one lead first".) |
| U13 | "خريطة مترو" | Metro map. (Chosen as the look of the world.) |
| U14 | "اكتب باقي الحزمة" | Write the rest of the package. |

"Them" in U7 is the repository ByteByteGoHq/system-design-101, which the owner first named as a starting point. Its licence is CC BY-NC-ND 4.0. Nothing from it is used: no text, no diagram, no title list, no category list, no name.

## Writer's assumptions

The writer offered each of these in the conversation and the owner did not change it. Record each with `assumed: true`.

| ID | Assumption | Based on |
|---|---|---|
| A1 | English only. | Offered twice as the default; not changed. |
| A2 | The curriculum is the 13 lines and 114 stations in `curriculum.json`, ordered along the path of a request. | The 13 lines were shown before U13; not changed. |
| A3 | Built with Game-Anything through the orchestrator workflow, as the last game was. | U1 |
| A4 | Static output, no database, no sign-in; progress on each device with a transfer code; installable and playable offline. | U1 (same as the last game) |
| A5 | The working title is "Systems Metro". The owner may rename it at the concept gate. | Offered with the image prompts; not changed. |
| A6 | Workers start at five per lead; the dispatcher reports token use after the first hour so the owner can lower it. | U9, U11 |
| A7 | Build-only until the owner says publish. The host and the public name are chosen before any SEO work. | Lesson from the last game |
