"""Oracle for when OK arrives against the follower's work, from rules K605, K606 and K608."""
import json
import sys

RULES = {"async": ["K605", "K608"], "on": ["K606", "K608"], "remote_apply": ["K608"]}


def solve(case):
    setting = case["setting"]
    way = case["oneWay"]
    at = {"leader-save": case["leaderSave"]}
    at["f-save"] = at["leader-save"] + way + case["followerSave"]  # the leader saves, then sends
    at["f-apply"] = at["f-save"] + case["applyDelay"]
    # what the leader waits for before it replies (K608)
    if setting == "async":
        ready = at["leader-save"]
    else:
        ready = at["f-save" if setting == "on" else "f-apply"] + way
    at["ok"] = ready + case["replyMs"]
    read = at["ok"] + case["readAfter"]
    events = sorted(at, key=at.get)
    assert len(set(at.values())) == 4 and read != at["f-apply"], case["id"]
    seen = "read-new" if at["f-apply"] < read else "read-old"
    times = {"leaderSave": at["leader-save"], "followerSave": at["f-save"],
             "followerApply": at["f-apply"], "ok": at["ok"], "read": read}
    return {"id": case["id"], "answer": events + [seen], "rules": RULES[setting], "times": times}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "commit-order", "answers": [solve(c) for c in cases]}))
