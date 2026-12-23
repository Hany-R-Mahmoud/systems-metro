"""Oracle for the walk from a service name to an instance, from rules K1212 to K1215."""
import json
import sys


def solve(case):
    matching = [p for p in case["pods"] if p["app"] == case["selector"]]  # K1212
    listed = [p["id"] for p in matching if p["ready"]]  # K1213
    if len(listed) > 1:
        raise ValueError(case["id"] + ": more than one instance could answer")
    path = ["app", "dns", "app"]  # ask for the name, get the DNS reply
    if not case["headless"]:
        path.append("svc")  # the reply is the one virtual address
    path += listed  # forwarded by the service, or picked by the caller
    if not matching:
        rule = "K1212"
    elif len(listed) < len(matching):
        rule = "K1213"
    else:
        rule = "K1215" if case["headless"] else "K1214"
    return {"id": case["id"], "answer": path, "rule": rule}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "name-to-instance", "answers": [solve(c) for c in cases]}))
