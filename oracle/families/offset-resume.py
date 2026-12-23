"""Oracle for records handled twice after a member dies, from rules K715 and K727."""
import json
import sys


def solve(case):
    groups = {g["id"]: g for g in case["groups"]}
    parts = []
    for part in case["parts"]:
        group = groups[part["group"]]
        finished = {o for o in case["offsets"] if o <= group["done"]}
        # The replacement starts at the committed offset, the next record to read.
        reread = [o for o in case["offsets"] if o >= group["committed"]]
        parts.append([f"r{o}" for o in reread if o in finished])
    return {"id": case["id"], "answer": {"parts": parts}, "rules": ["K715", "K727"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "offset-resume", "answers": [solve(c) for c in cases]}))
