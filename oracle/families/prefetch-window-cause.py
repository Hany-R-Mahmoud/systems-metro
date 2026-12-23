"""Oracle for prefetch-window-cause, from rules K718 and K719.

The broker pushes while fewer messages than the limit are unconfirmed, oldest waiting first. A
confirmation frees the named message, or it and every earlier unconfirmed one. The receiver works
the messages in order and sends each confirmation as the named work ends.

Reads {"cases": [...], "answers": [{"case": index, "answer": ...}]} and prints the
keys of the cases and, when answers are asked, a verdict on each.
"""
import json
import sys

BELIEF = "The limit only has to cover the messages that one confirmation frees."


def right(case, answer):
    if not isinstance(answer, dict):
        return False
    limit = answer.get("limit")
    if type(limit) is not int or not 1 <= limit <= case["limits"]["max"]:
        return False
    sizes = [m["size"] for m in case["messages"]]
    unconfirmed = list(range(1, len(sizes) + 1))
    # The buffer is always the first `limit` unconfirmed messages.
    def fits():
        return sum(sizes[m - 1] for m in unconfirmed[:limit]) <= case["goal"]["room"]

    if not fits():
        return False
    for work in range(1, len(sizes) + 1):
        if work not in unconfirmed[:limit]:
            return False
        for c in case["confirms"]:
            if c["after"] != work:
                continue
            tag = int(c["id"][1:])
            if c["what"] == "and earlier":
                unconfirmed = [m for m in unconfirmed if m > tag]
            else:
                unconfirmed.remove(tag)
            if not fits():
                return False
    return True


def most_freed(case):
    unconfirmed = set(range(1, len(case["messages"]) + 1))
    most = 0
    for c in case["confirms"]:
        tag = int(c["id"][1:])
        gone = {m for m in unconfirmed if m <= tag} if c["what"] == "and earlier" else {tag}
        most = max(most, len(gone))
        unconfirmed -= gone
    return most


def key_of(case):
    top = case["limits"]["max"]
    accepts = [{"limit": n} for n in range(1, top + 1) if right(case, {"limit": n})]
    return {
        "id": case["id"],
        "answer": accepts[0],
        "accepts": accepts,
        "belief": {"text": BELIEF, "answer": {"limit": most_freed(case)}},
        "extremes": [{"limit": 1}, {"limit": top}],
        "rule": "K718",
    }


data = json.load(sys.stdin)
cases = data["cases"]
out = {"family": "prefetch-window-cause", "answers": [key_of(case) for case in cases]}
if "answers" in data:
    out["verdicts"] = [right(cases[a["case"]], a["answer"]) for a in data["answers"]]
print(json.dumps(out))
