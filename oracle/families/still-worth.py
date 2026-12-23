"""Oracle for whether queued work can still finish in time, from rule K927."""
import json
import sys


def solve(case):
    takes = {j["kind"]: j["seconds"] for j in case["jobs"]}
    answer = {
        r["id"]: "work" if r["waited"] + takes[r["kind"]] <= r["limit"] else "drop"
        for r in case["requests"]
    }
    return {"id": case["id"], "answer": answer, "rules": ["K927"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "still-worth", "answers": [solve(c) for c in cases]}))
