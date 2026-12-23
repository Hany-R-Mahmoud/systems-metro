"""Oracle for the path of a message to done or to dead letters, from rules K720 and K721."""
import json
import sys


def path(tries, fails):
    walk = ["queue"]
    received = 0
    while received < tries:
        received += 1
        walk.append("worker")
        if received > fails:  # deleted after a success
            return walk + ["done"]
        walk.append("queue")  # not deleted: visible again
    return walk + ["dlq"]


def solve(case):
    parts = [path(case["tries"], p["fails"]) for p in case["parts"]]
    return {"id": case["id"], "answer": {"parts": parts}, "rules": ["K720", "K721"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "dead-letter", "answers": [solve(c) for c in cases]}))
