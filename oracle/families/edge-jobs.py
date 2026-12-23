"""Oracle for gateway or service, from rules K318, K319 and K320."""
import json
import sys

# K318 and K319: routing and jobs every service needs the same way belong to the gateway.
GATEWAY = {
    "End TLS", "Check login token", "Limit request rate", "Log every request",
    "Route by path", "Add request ID", "Reject bad API key", "Count all requests",
}
# K320: decisions that need one service's own rules or data stay in that service.
SERVICE = {
    "Price the cart", "Check stock level", "Apply a discount", "Sam sees order 7?",
    "Charge the order", "Reserve a seat", "Work out order tax", "Approve a refund",
}


def place(label):
    if label in GATEWAY:
        return "gateway"
    if label in SERVICE:
        return "service"
    raise ValueError(f"unknown job: {label}")


def solve(case):
    return {
        "id": case["id"],
        "answer": {item["id"]: place(item["label"]) for item in case["items"]},
        "rules": ["K318", "K319", "K320"],
    }


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "edge-jobs", "answers": [solve(c) for c in cases]}))
