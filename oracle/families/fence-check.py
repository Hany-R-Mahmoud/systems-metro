"""Oracle for what a store does with numbered writes, from rules K822 and K823."""
import json
import sys


def solve(case):
    numbers = case["holders"]
    accepted = [case["seen"]]  # every number the store has been shown
    answer = {}
    for write in case["writes"]:
        number = numbers[write["by"]]
        if any(older > number for older in accepted):
            answer[write["id"]] = "refused"
        else:
            answer[write["id"]] = "stored"
            accepted.append(number)
    return {"id": case["id"], "answer": answer, "rules": ["K823", "K822"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "fence-check", "answers": [solve(c) for c in cases]}))
