"""Oracle for 401, 403 and allowed, from rules K1101 to K1103."""
import json
import sys


def verdict(case, request):
    person = next(p for p in case["people"] if p["name"] == request["who"])
    if person["login"] != "valid":  # K1101 and K1102: identity comes first
        return "401"
    if request["action"] not in case["roles"][person["role"]]:  # K1103
        return "403"
    return "ok"


def solve(case):
    answer = {r["id"]: verdict(case, r) for r in case["requests"]}
    return {"id": case["id"], "answer": answer, "rules": ["K1101", "K1102", "K1103"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "access-verdict", "answers": [solve(c) for c in cases]}))
