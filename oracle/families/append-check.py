"""Oracle for optimistic concurrency on a stream, from rule K1226."""
import json
import sys


def solve(case):
    version = case["version"]
    outcomes = []
    for append in case["appends"]:
        if append["read"] == version:
            outcomes.append("appended")
            version += 1
        else:  # the stream changed since this writer read it
            outcomes.append("rejected")
    return {"id": case["id"], "answer": outcomes, "rule": "K1226", "versionAfter": version}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "append-check", "answers": [solve(c) for c in cases]}))
