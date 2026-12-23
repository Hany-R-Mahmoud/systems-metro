"""Oracle for what a user's roles allow, from rule K1104."""
import json
import sys


def solve(case):
    granted = set()
    for role in case["held"]:  # permissions only add up
        granted |= set(case["roles"][role])
    answer = [a["id"] for a in case["actions"] if a["id"] in granted]
    return {"id": case["id"], "answer": answer, "rules": ["K1104"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "role-grants", "answers": [solve(c) for c in cases]}))
