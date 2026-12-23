"""Oracle for majority and remaining tolerance, from rule K817."""
import json
import sys


def solve(case):
    members, stopped = case["members"], case["stopped"]
    need = members // 2 + 1
    running = members - stopped
    # lose one more at a time while a majority of all members would still run
    more = 0
    while running - (more + 1) >= need:
        more += 1
    return {"id": case["id"], "answer": {"need": need, "more": more}, "rule": "K817"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "quorum-size", "answers": [solve(c) for c in cases]}))
