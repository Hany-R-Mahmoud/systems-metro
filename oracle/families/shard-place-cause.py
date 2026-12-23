"""Oracle for shard-place-cause, from K613.

K613: range sharding gives each shard an unbroken stretch of key values, and a
query for a span of keys goes to only the shards that hold it. The case states
that a shard's start is its first key, that shard 3 starts above shard 2, how
many keys a shard may hold, and the span that must be held by one shard.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys

BELIEF = "Ranges of equal width give every shard an equal share."
LAST = 39


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    a, b = answer.get("from2"), answer.get("from3")
    if type(a) is not int or type(b) is not int or not 1 <= a < b <= LAST:
        return False
    stretches = [range(0, a), range(a, b), range(b, LAST + 1)]
    if any(sum(k in s for k in case["keys"]) > case["share"] for s in stretches):
        return False
    span = range(case["span"]["from"], case["span"]["to"] + 1)
    return sum(any(v in s for v in span) for s in stretches) == 1


def key_of(case):
    accepts = [{"from2": a, "from3": b} for a in range(1, LAST + 1) for b in range(1, LAST + 1)
               if right(case, {"from2": a, "from3": b})]
    width = (LAST + 1) / 3
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"from2": round(width), "from3": round(2 * width)}},
        "extremes": [{"from2": 1, "from3": 2}, {"from2": LAST - 1, "from3": LAST}],
        "rules": ["K613"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "shard-place-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
