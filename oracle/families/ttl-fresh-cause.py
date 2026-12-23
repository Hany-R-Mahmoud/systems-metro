"""Oracle for ttl-fresh-cause, from K5 and K408.

K5: a copy is fresh while its lifetime is greater than its age; equal is stale.
K408: a stale copy makes the cache ask the origin. The case states that every
such trip takes no time and starts the copy's age at 0.
An answer is too old when the item changed after the copy was brought, more than
`oldFor` seconds before the request.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys

BELIEF = "A lifetime longer than the time old data is allowed would always break that limit."
LONGEST = 60


def right(case, answer):
    life = answer.get("lifetime") if isinstance(answer, dict) else None
    if type(life) is not int or not 1 <= life <= LONGEST:
        return False
    brought = []
    for now in case["requests"]:
        if not brought or not life > now - brought[-1]:
            brought.append(now)
            continue
        if any(brought[-1] < change < now - case["oldFor"] for change in case["changes"]):
            return False
    return len(brought) <= case["maxTrips"]


def key_of(case):
    accepts = [{"lifetime": life} for life in range(1, LONGEST + 1) if right(case, {"lifetime": life})]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"lifetime": case["oldFor"]}},
        "extremes": [{"lifetime": 1}, {"lifetime": LONGEST}],
        "rules": ["K5", "K408"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "ttl-fresh-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
