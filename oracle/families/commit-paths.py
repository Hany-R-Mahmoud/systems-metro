"""Oracle for two-phase commit endings, from rules K824, K825, K826 and K830."""
import json
import sys


def solve(case):
    participants = case["participants"]
    fail_after = case["toldBeforeFail"]  # None: the coordinator stays up
    commit = all(p["can"] == "yes" for p in participants)
    parts = []
    for position, p in enumerate(participants):
        if p["can"] == "silent":
            parts.append(["aborts"])  # never said prepared, so it may abort alone
        elif p["can"] == "no":
            parts.append(["no", "aborts"])
        elif fail_after is None or position < fail_after:
            parts.append(["prepared", "commits" if commit else "aborts"])
        else:
            parts.append(["prepared", "waits"])
    refused = any(p["can"] == "no" for p in participants)  # K830: cannot commit, so votes no
    rules = ["K824", "K825"] + (["K830"] if refused else []) + (["K826"] if fail_after is not None else [])
    return {"id": case["id"], "answer": {"parts": parts}, "commit": commit, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "commit-paths", "answers": [solve(c) for c in cases]}))
