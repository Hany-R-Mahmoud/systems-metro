"""Oracle for status classes: each outcome has a code, and the first digit is the class (K205)."""
import json
import sys

CODE = {
    "Order is saved": 201, "Profile sent back": 200, "Deleted, no body": 204, "Job queued, later": 202,
    "Page has new home": 301, "Use your own copy": 304, "Go get it at /r/9": 303, "Use /tmp this time": 307,
    "Body is not JSON": 400, "Login is missing": 401, "No such item": 404, "Too many requests": 429,
    "Method not allowed": 405,
    "Code crashes": 500, "Down for repairs": 503, "Upstream silent": 504, "Not built yet": 501,
}


def solve(case):
    answer = {item["id"]: f"s{CODE[item['text']] // 100}" for item in case["items"]}
    rules = {"K205"}
    for name in answer.values():
        rules.add("K206" if name in ("s2", "s3") else "K207")
    return {"id": case["id"], "answer": answer, "rules": sorted(rules)}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "status-class", "answers": [solve(c) for c in cases]}))
