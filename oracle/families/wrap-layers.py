"""Oracle for the frame a sender builds, from rules K104, K105 and K106."""
import json
import sys


def solve(case):
    path = ["laptop"] + [f"r{i}" for i in range(1, case["routers"] + 1)] + ["server"]
    next_hop = path[case["sender"] + 1]
    transport = {"TCP": "tcp", "UDP": "udp"}[case["transport"]]
    # K104: outermost first is link, internet, transport, data. K105: link names the next hop, IP the end host.
    answer = [f"link-{next_hop}", f"ip-{path[-1]}", transport, "data"]
    rules = ["K104", "K105"]
    if case["sender"] > 0:  # K106: a router builds a new link header and keeps the IP addresses
        rules.append("K106")
    return {"id": case["id"], "answer": answer, "rules": rules}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "wrap-layers", "answers": [solve(c) for c in cases]}))
