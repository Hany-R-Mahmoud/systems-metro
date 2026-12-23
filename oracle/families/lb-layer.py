"""Oracle for the least a balancer must do, from rules K312, K313 and K314."""
import json
import sys

# K312: protocol, addresses and ports are visible at layer 4, encrypted or not.
# K313: host, path, method, headers, cookies and query need layer 7.
# K314: inside HTTPS those are readable only after ending TLS.
NEEDS = {
    "l4": [
        "TCP port 5432", "TCP port 25", "UDP port 53", "UDP source IP",
        "HTTP client IP", "HTTP port 8080", "HTTPS client IP", "HTTPS to port 443",
    ],
    "l7": [
        "HTTP path /images", "HTTP host api", "HTTP method POST",
        "HTTP header beta", "HTTP query v=2",
    ],
    "tls": [
        "HTTPS path /cart", "HTTPS cookie beta", "HTTPS method POST",
        "HTTPS query v=2", "HTTPS header beta",
    ],
}
BIN = {label: bin_id for bin_id, labels in NEEDS.items() for label in labels}


def solve(case):
    return {
        "id": case["id"],
        "answer": {item["id"]: BIN[item["label"]] for item in case["items"]},
        "rules": ["K312", "K313", "K314"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "lb-layer", "answers": [solve(c) for c in cases]}))
