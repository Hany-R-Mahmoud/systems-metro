"""Oracle for command and query routing, from rules K1220 and K1221."""
import json
import sys

# Does the request change data? Keyed on the exact item text.
CHANGES = {
    "Cancel booking": True, "Check out cart": True, "Take next ticket": True,
    "Mark all as read": True, "Check in a guest": True, "Hold a seat": True,
    "Use a voucher": True, "Rename playlist": True, "Pay the invoice": True,
    "Vote on a post": True, "Draw next number": True, "Leave a review": True,
    "Show my bookings": False, "Count free seats": False, "Check the price": False,
    "Preview the total": False, "Search the menu": False, "Download receipt": False,
    "List open orders": False, "See order status": False, "Read the reviews": False,
    "View the voucher": False, "Find a playlist": False, "Show queue length": False,
}


def solve(case):
    bins = {i["id"]: "write" if CHANGES[i["label"]] else "read" for i in case["items"]}
    return {"id": case["id"], "answer": bins, "rules": ["K1220", "K1221"]}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "cqrs-route", "answers": [solve(c) for c in cases]}))
