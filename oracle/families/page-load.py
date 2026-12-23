"""Oracle for the path of one page request, from rules K5, K101, K103 and K130."""
import json
import sys


def younger(record, limit):
    # equal age counts as out of date, for copies and address records alike
    return record is not None and record["age"] < record[limit]


def solve(case):
    path = ["br", "bc", "br"]  # the browser's own cache is looked at first
    rules = ["K5", "K130"]
    if not younger(case["browserCopy"], "life"):
        rules.append("K103")
        if not younger(case["address"], "ttl"):
            path += ["dns", "br"]
            rules.append("K101")
        path.append("cdn")
        if not younger(case["cdnCopy"], "life"):
            path += ["web", "cdn"]
        path.append("br")
    return {"id": case["id"], "answer": path, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "page-load", "answers": [solve(c) for c in cases]}))
