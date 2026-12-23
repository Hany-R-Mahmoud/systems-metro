"""Oracle for page 2 of a changing list: offset (K212) or cursor (K213)."""
import json
import sys


def solve(case):
    size = case["pageSize"]
    first = case["list"][:size]
    now = case["added"] + [row for row in case["list"] if row not in case["removed"]]
    if case["method"] == "offset":
        page, rule = now[size:size * 2], "K212"
    else:
        assert case["method"] == "cursor"
        page, rule = [row for row in now if row < first[-1]][:size], "K213"
    return {"id": case["id"], "answer": [f"r{row}" for row in page], "rules": [rule]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "page-next", "answers": [solve(c) for c in cases]}))
