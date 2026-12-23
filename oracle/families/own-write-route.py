"""Oracle for which copies may serve this user, from rules K610, K611 and K612."""
import json
import sys


def solve(case):
    seen = case["seenPos"]
    good = ["leader"]  # the leader holds every write
    for copy in case["copies"]:
        has_own = copy["applied"] >= case["writePos"]  # K610, K611
        not_back = seen is None or copy["applied"] >= seen  # K612
        if has_own and not_back:
            good.append(copy["id"])
    need = case["writePos"] if seen is None else max(case["writePos"], seen)
    rules = ["K610", "K611"] + ([] if seen is None else ["K612"])
    return {"id": case["id"], "answer": good, "rules": rules, "need": need}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "own-write-route", "answers": [solve(c) for c in cases]}))
