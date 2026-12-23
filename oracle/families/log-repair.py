"""Oracle for how a leader repairs a follower's log, from rules K815 and K816."""
import json
import sys


def solve(case):
    leader, follower = case["leader"], case["follower"]
    tried = []
    position = len(leader)  # the entry just before the new one
    while True:
        tried.append(position)
        # accepted only if the follower has an entry there with the same term
        if position <= len(follower) and follower[position - 1] == leader[position - 1]:
            break
        position -= 1
    conflict = next(
        i for i in range(position + 1, len(follower) + 1)
        if i > len(leader) or follower[i - 1] != leader[i - 1]
    )
    slots = [f"s{i}" for i in tried]
    dropped = [f"s{i}" for i in range(conflict, len(follower) + 1)]
    return {
        "id": case["id"],
        "answer": {"parts": [slots, dropped]},
        "tried": slots,
        "dropped": dropped,
        "match": position,
        "rules": ["K815", "K816"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "log-repair", "answers": [solve(c) for c in cases]}))
