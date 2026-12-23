"""Oracle for whether a failed call is sent again, from rules K909 and K910."""
import json
import sys

REPEATABLE = {"GET", "PUT", "DELETE"}  # K909


def decide(call, limit):
    # K910: a malformed or overload-rejected request is not retried, and tries are capped.
    if call["why"] != "lost" or call["try"] >= limit:
        return "stop"
    # K909: after a lost connection a POST needs to be known safe to repeat.
    return "again" if call["method"] in REPEATABLE or call["key"] else "stop"


def solve(case):
    answer = {c["id"]: decide(c, case["max"]) for c in case["calls"]}
    return {"id": case["id"], "answer": answer, "rules": ["K909", "K910"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "retry-call", "answers": [solve(c) for c in cases]}))
