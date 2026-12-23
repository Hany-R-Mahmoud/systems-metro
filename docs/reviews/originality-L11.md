# Originality review: line L11 (S01 to S09)

Result: **0 strong, 8 mild.** No copied sentence and no run of seven or more shared words found (terms of art and formulas excepted). The mild flags follow a source's sentence frame.

## Checked

- 344 sentences and strings: 43 rule statement sentences and 33 misconceptions in `content/knowledge/L11.json`, 20 source summary sentences, 61 card point sentences, the 18 attack texts in the pool of `content/families/attack-stop/solve.js`, 31 distinct asks and 131 distinct case notes in the 15 families, 7 generator notes.
- Also read, not counted: diagram, fact, item, bin and dial labels in the nine stations and their families.
- Sources: all 20 in the knowledge file were opened.
- Limits: the comparison was by eye, not by an n-gram tool. For the RFCs, OpenID Connect Core and MDN, only quoted extracts of the relevant sections were read. Long AWS, Django and Kubernetes pages were read in part, including the relevant sections.
- Diagrams: the station diagrams do not mirror a figure described in the text read. Figure images were not opened.
- Attack texts: two web searches found no matching wording. They are common teaching cases, worded our own way.
- Names, logos, courses, publishers, real transit systems: none found in player text. OAuth 2.0, OpenID Connect and TLS are used where the rule is about them.

## Flags (all mild)

| Where | Our text | Too close to | Replacement |
|---|---|---|---|
| K1105 statement, sentence 2 | "The salt should be different for every password." | RFC 9106 3.1: "The salt SHOULD be unique for each password." | "No two passwords should be given the same salt." |
| K1113 statement | "A token is accepted only while the current time is before its expiry time; a receiver may allow a small leeway for clock differences." | RFC 7519 4.1.4: "MAY provide for some small leeway ... to account for clock skew." | "A token stops being accepted when its expiry time arrives. Because clocks drift, a receiver may add a short margin." |
| L11-S04 card point 3 | "The token is accepted only before its expiry time. An API may allow a little slack for clocks that differ." | RFC 7519 4.1.4, the same two sentences in the same order | "Once the expiry time arrives the API refuses the token, give or take a short margin it may add because clocks drift." |
| L11-S04 card point 4, sentence 1 | "The audience claim names who the token is for." | RFC 7519 4.1.3: "claim identifies the recipients that the JWT is intended for." | Whole point: "Each token lists its audience. An API that cannot find itself in that list turns the token down." |
| K1116 statement, sentence 2 | "If the return address or client id is invalid, the user is told and is not redirected there." | RFC 6749 4.1.2.1: "SHOULD inform the resource owner of the error and MUST NOT automatically redirect" | "A bad client id or return address never gets a redirect; the authorization server shows the error itself." |
| K1131 statement | "Give each identity only the permissions its task needs, naming the actions and the resources." | AWS IAM best practices, least privilege: "grant only the permissions required to perform a task." | "For every identity, list which actions it may take on which resources, and include nothing its job can do without." |
| K1133 statement | "A secret saved in a shared file or code repository is open to everyone who can read it; encoding it does not hide it." | Kubernetes Secrets good practices: "the secret is available to everyone who can read the manifest." | "Commit a secret or pass its file around, and every reader of that copy holds the secret, encoded or not." |
| L11-S09 card point 4 | "A secret saved in a code repository is open to everyone who can read the repository. Encoding it does not hide it." | Same Kubernetes sentence | "Once a secret is committed, everyone with access to the repository has it, even if it was encoded first." |

Each replacement for a card point is under the 160 character limit.

## Looked at and not flagged

- K1103 "understands but refuses" echoes RFC 9110 15.5.4, but it is the definition of 403 in a different frame.
