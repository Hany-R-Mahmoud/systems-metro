"""Oracle for a recursive DNS lookup, from rules K101, K102 and K103."""
import json
import sys


def usable(record):
    return record is not None and record["age"] < record["ttl"]  # K103: age == ttl is expired


def solve(case):
    path = ["dev", "res"]  # K101: the device asks only its resolver
    if not usable(case["address"]):
        # K102 referral order, K103 start at the closest server still cached
        if usable(case["domainNs"]):
            servers = ["auth"]
        elif usable(case["tldNs"]):
            servers = ["tld", "auth"]
        else:
            servers = ["root", "tld", "auth"]
        for server in servers:
            path += [server, "res"]
    path.append("dev")
    cold = all(case[k] is None for k in ("address", "domainNs", "tldNs"))
    return {"id": case["id"], "answer": path, "rule": "K102" if cold else "K103"}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "dns-lookup", "answers": [solve(c) for c in cases]}))
