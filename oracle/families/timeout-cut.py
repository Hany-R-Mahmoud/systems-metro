"""Oracle for which calls a caller gives up on, from rule K904."""
import json
import sys


def solve(case):
    # K904: the wait counts network time; a reply exactly at the limit is accepted.
    waits = [c["server"] + case["network"] for c in case["calls"]]
    answer = [c["id"] for c, w in zip(case["calls"], waits) if w > case["timeout"]]
    return {"id": case["id"], "answer": answer, "waits": waits, "rule": "K904"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "timeout-cut", "answers": [solve(c) for c in cases]}))
