"""Oracle for the first channel that works for a page, from rules K126 to K129."""
import json
import sys


def channel(page):
    works = {
        "sse": not page["sends"] and not page["proxyHolds"],  # one way, streamed
        "poll": not page["sends"],  # each response is complete
        "ws": True,  # either side sends at any time
    }
    return next(name for name in ("sse", "poll", "ws") if works[name])


def solve(case):
    return {
        "id": case["id"],
        "answer": {p["id"]: channel(p) for p in case["pages"]},
        "rules": ["K126", "K127", "K128", "K129"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "push-channel", "answers": [solve(c) for c in cases]}))
