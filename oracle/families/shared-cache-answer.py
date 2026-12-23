"""Oracle for what a shared cache may answer, from rules K221, K222 and K5."""
import json
import sys


def reason(call):
    if call["method"] != "GET":  # gRPC travels as POST, and a POST is never answered from a stored reply
        return "not a GET"
    if call["age"] is None:
        return "no copy"
    return "fresh" if call["lifetime"] > call["age"] else "stale"


def solve(case):
    why = {call["id"]: reason(call) for call in case["calls"]}
    return {
        "id": case["id"],
        "answer": [call["id"] for call in case["calls"] if why[call["id"]] == "fresh"],
        "rules": ["K222", "K5", "K221"],
        "why": why,
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "shared-cache-answer", "answers": [solve(c) for c in cases]}))
