"""Oracle for join row counts, from rules K516 and K517."""
import json
import sys


def solve(case):
    inner = 0
    unmatched = []
    for customer in case["customers"]:
        partners = sum(1 for order in case["orders"] if order["customer"] == customer)
        inner += partners
        if partners == 0:
            unmatched.append(customer)
    return {
        "id": case["id"],
        "answer": {"inner": inner, "left": inner + len(unmatched)},
        "rules": ["K516", "K517"],
        "unmatched": unmatched,
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "join-rows", "answers": [solve(c) for c in cases]}))
