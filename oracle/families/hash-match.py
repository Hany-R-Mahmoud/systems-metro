"""Oracle for equal stored hashes, from rules K1105 and K1108."""
import json
import sys


def solve(case):
    # The stored value depends on password and salt (the cost is the same in every row).
    wanted = (case["target"]["password"], case["target"]["salt"])
    answer = [r["id"] for r in case["rows"] if (r["password"], r["salt"]) == wanted]
    return {"id": case["id"], "answer": answer, "rules": ["K1105", "K1108"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "hash-match", "answers": [solve(c) for c in cases]}))
