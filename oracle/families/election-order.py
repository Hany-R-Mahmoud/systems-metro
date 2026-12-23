"""Oracle for who stands and who wins an election, from rules K810 to K813."""
import json
import sys


def solve(case):
    need = len(case["nodes"]) // 2 + 1  # of all nodes, stopped ones included
    up = [n for n in case["nodes"] if n["up"]]
    votes = {}
    # Every node that stands takes a new term, so each up node has a fresh vote to give it.
    for candidate in sorted(up, key=lambda n: n["ms"]):
        mine = (candidate["lastTerm"], candidate["lastSlot"])  # last term first, then length
        votes[candidate["id"]] = 1 + sum(
            1 for voter in up if voter is not candidate and (voter["lastTerm"], voter["lastSlot"]) <= mine)
        if votes[candidate["id"]] >= need:
            break
    return {"id": case["id"], "answer": list(votes), "rules": ["K810", "K811", "K812"], "votes": votes, "need": need}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "election-order", "answers": [solve(c) for c in cases]}))
