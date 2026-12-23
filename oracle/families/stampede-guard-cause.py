"""Oracle for stampede-guard-cause, from K413 to K415.

The first caller takes the lock and reads the database; the new copy is cached at
`fetchMs` (K413, K414). A caller arriving before then waits for that copy unless
the wait would be longer than the limit: then it gives up at the limit, reads the
database itself (`readMs`, stated on the case) and its reply is not saved (K415).
A caller arriving from `fetchMs` on finds the new copy.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys

BELIEF = "A caller is answered within the wait limit, so the limit can equal the time allowed."
LIMITS = range(0, 1001, 10)


def right(case, answer):
    limit = answer.get("waitLimitMs") if isinstance(answer, dict) else None
    if type(limit) is not int or limit not in LIMITS:
        return False
    reads = 1
    for arrives in case["arrivalsMs"][1:]:
        left = max(case["fetchMs"] - arrives, 0)
        if left > limit:
            reads += 1
            left = limit + case["readMs"]
        if left > case["maxCallerMs"]:
            return False
    return reads <= case["maxReads"]


def key_of(case):
    accepts = [{"waitLimitMs": limit} for limit in LIMITS if right(case, {"waitLimitMs": limit})]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"waitLimitMs": case["maxCallerMs"]}},
        "extremes": [{"waitLimitMs": LIMITS[0]}, {"waitLimitMs": LIMITS[-1]}],
        "rules": ["K413", "K414", "K415"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "stampede-guard-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
