"""Oracle for how often work gets done after a crash, from rules K706, K707 and K708."""
import json
import sys

BIN = {0: "never", 1: "once", 2: "twice"}


def times(message):
    """Play the first worker up to its death, then a second worker that does not die."""
    steps = ["confirm", "work"] if message["order"] == "confirm-first" else ["work", "confirm"]
    reached = {"never": 2, "before": 0, "between": 1, "after": 2}[message["dies"]]
    done, confirmed, saved = 0, False, False
    for step in steps[:reached]:
        if step == "confirm":
            confirmed = True
        else:
            done += 1
            saved = message["saves"]
    if not confirmed and not saved:  # delivered again, and no record says it was done
        done += 1
    return done


def solve(case):
    rules = set()
    for m in case["messages"]:
        rules.add("K706" if m["order"] == "confirm-first" else "K707")
        if m["saves"]:
            rules.add("K708")
    return {
        "id": case["id"],
        "answer": {m["id"]: BIN[times(m)] for m in case["messages"]},
        "rules": sorted(rules),
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "ack-crash", "answers": [solve(c) for c in cases]}))
