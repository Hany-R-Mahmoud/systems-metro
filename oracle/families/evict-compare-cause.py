"""Oracle for evict-compare-cause, from K6 and K409.

K6: LRU drops the key used longest ago. K409: LFU drops the key with the fewest
uses, on a tie the one used longest ago. Nothing leaves before the new key, so
every use so far counts.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys
from itertools import product

BELIEF = "Reading each other key once is enough to make LFU drop the key I leave alone."


def dropped(case, added):
    uses, last = {}, {}
    for when, key in enumerate(case["before"] + added):
        uses[key] = uses.get(key, 0) + 1
        last[key] = when
    return min(last, key=last.get), min(uses, key=lambda k: (uses[k], last[k]))


def right(case, answer):
    parts = answer.get("parts") if isinstance(answer, dict) else None
    added = parts[0] if isinstance(parts, list) and parts else None
    return (
        isinstance(added, list)
        and len(added) <= case["add"]
        and all(key in case["before"] for key in added)
        and dropped(case, added) == (case["lru"], case["lfu"])
    )


def key_of(case):
    keys = list(dict.fromkeys(case["before"]))  # first use first
    accepts = [
        {"parts": [list(added)]}
        for length in range(case["add"] + 1)
        for added in product(keys, repeat=length)
        if right(case, {"parts": [list(added)]})
    ]
    others = [key for key in keys if key not in (case["lru"], case["lfu"])]
    full = [keys[i % len(keys)] for i in range(case["add"])]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"parts": [others]}},
        "extremes": [{"parts": [[]]}, {"parts": [full]}],
        "rules": ["K6", "K409"],
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "evict-compare-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
