"""Oracle for which service owns a table, from rules K1205 and K1207."""
import json
import sys


def solve(case):
    # The source of truth is the service that records the changes; read rates do not count.
    owners = {table["id"]: table["writer"] for table in case["tables"]}
    return {"id": case["id"], "answer": owners, "rules": ["K1205", "K1207"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "data-owner", "answers": [solve(c) for c in cases]}))
