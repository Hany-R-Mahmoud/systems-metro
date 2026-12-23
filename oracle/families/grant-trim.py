"""Oracle for trimming permissions to what the code does, from rule K1131."""
import json
import sys


def solve(case):
    needed = {(c["verb"], c["thing"]) for c in case["calls"]}
    # "all" names no action, so it is never least privilege, used thing or not.
    remove = [g["id"] for g in case["grants"]
              if g["verb"] == "all" or (g["verb"], g["thing"]) not in needed]
    return {"id": case["id"], "answer": remove, "rule": "K1131"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "grant-trim", "answers": [solve(c) for c in cases]}))
