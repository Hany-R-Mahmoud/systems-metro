"""Oracle for which requests an overloaded server turns away, from rules K924, K925 and K926."""
import json
import sys

RANK = {"must": 0, "high": 1, "low": 2, "spare": 3}


def solve(case):
    left = case["capacity"]
    requests = case["requests"]
    turned_away = set()
    full = False
    for arrival in sorted(range(len(requests)), key=lambda i: (RANK[requests[i]["level"]], i)):
        cost = 1 if case["cheap"] and requests[arrival]["level"] in ("low", "spare") else 2
        full = full or cost > left
        if full:
            turned_away.add(arrival)
        else:
            left -= cost
    answer = [r["id"] for i, r in enumerate(requests) if i in turned_away]
    return {"id": case["id"], "answer": answer, "rules": ["K924", "K925", "K926"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "shed-reject", "answers": [solve(c) for c in cases]}))
