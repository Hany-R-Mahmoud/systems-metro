"""Oracle for lru-evict-cause, from rule K6: the key used longest ago leaves, and a read is a use.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and a verdict on every answer.
"""
import json
import sys
from itertools import product

BELIEF = "The key that was added first leaves, however recently it was read."


def leaves(case, added):
    used = {}  # key in the cache -> when it was last used
    gone = None
    for when, key in enumerate(case["before"] + added + case["after"]):
        if key not in used and len(used) == case["capacity"]:
            gone = min(used, key=used.get)
            del used[gone]
        used[key] = when
    return gone


def right(case, answer):
    parts = answer.get("parts") if isinstance(answer, dict) else None
    added = parts[0] if isinstance(parts, list) and parts else None
    return (
        isinstance(added, list)
        and len(added) <= case["add"]
        and all(key in case["before"] for key in added)
        and leaves(case, added) == case["target"]
    )


def key_of(case):
    keys = list(dict.fromkeys(case["before"]))  # first read first
    accepts = [
        {"parts": [list(added)]}
        for length in range(case["add"] + 1)
        for added in product(keys, repeat=length)
        if leaves(case, list(added)) == case["target"]
    ]
    full = [keys[i % len(keys)] for i in range(case["add"])]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"parts": [[]]}},
        "extremes": [{"parts": [[]]}, {"parts": [full]}],
        "rule": "K6",
    }


data = json.load(sys.stdin)
cases = data["cases"]
print(json.dumps({
    "family": "lru-evict-cause",
    "answers": [key_of(case) for case in cases],
    "verdicts": [right(cases[a["case"]], a["answer"]) for a in data.get("answers", [])],
}))
