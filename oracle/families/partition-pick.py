"""Oracle for the partition each message goes to, from rules K710 and K712."""
import json
import sys


def solve(case):
    parts = []
    for part in case["parts"]:
        parts.append({m["id"]: f"p{divmod(m['key'], part['count'])[1]}" for m in part["messages"]})
    rules = ["K710", "K712"] if len(case["parts"]) > 1 else ["K710"]
    return {"id": case["id"], "answer": {"parts": parts}, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "partition-pick", "answers": [solve(c) for c in cases]}))
