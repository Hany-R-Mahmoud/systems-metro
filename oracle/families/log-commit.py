"""Oracle for when a new entry commits, from rules K814, K815 and K816."""
import json
import sys


def solve(case):
    followers = case["followers"]
    nodes = len(followers) + 1
    # the leader counts itself; more than half of all nodes must store the entry
    need = nodes // 2 + 1 - 1
    # one refusal per missing entry, then success: lacks + 1 round trips
    yes_at = {f["id"]: f["ms"] * (f["lacks"] + 1) for f in followers if f["up"]}
    path = ["client", "leader"]
    for follower in sorted(yes_at, key=yes_at.get)[:need]:
        path += [follower, "leader"]
    path.append("client")
    behind = any(f["up"] and f["lacks"] for f in followers)
    return {
        "id": case["id"],
        "answer": path,
        "need": need,
        "yesAt": yes_at,
        "rules": ["K814", "K816"] if behind else ["K814"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "log-commit", "answers": [solve(c) for c in cases]}))
