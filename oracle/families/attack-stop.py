"""Oracle for which defence stops an attack, from rules K1127 to K1129."""
import json
import sys

# K1127: the input becomes part of a database command.
# K1128: the input runs, or is drawn, in a page that people see.
# K1129: another site makes the signed-in browser send a change.
DEFENCE = {
    "A quote mark in product search makes the database query return every row.": "param",
    "Text typed as a username removes the password test from the login query.": "param",
    "Extra words in an order number make the query list other people's orders.": "param",
    "A city filter value makes the delete command remove other cities' rows.": "param",
    "A coupon code makes the price query match every coupon in the database.": "param",
    "SQL words in an API field make the update command change every account.": "param",
    "A review holding a script tag runs in the browser of everyone who reads it.": "escape",
    "A display name draws a fake login box on the page that other people see.": "escape",
    "A crafted search link makes the site's own results page run its script.": "escape",
    "A ticket subject runs a script when staff open the ticket list page.": "escape",
    "A profile bio runs code in the browser of each visitor to the profile.": "escape",
    "An error page shows the address you asked for, and a script in it runs.": "escape",
    "Another site auto-sends a hidden form that changes your account email.": "token",
    "A page elsewhere posts a money transfer while you are signed in to your bank.": "token",
    "A hidden form on some other forum makes your browser follow a user here.": "token",
    "A button on another site posts \"delete project\" to us with your cookie.": "token",
    "A game site posts a password change to a shop you are signed in to.": "token",
    "A different site's page submits a new delivery address to your store.": "token",
}
RULE = {"param": "K1127", "escape": "K1128", "token": "K1129"}


def solve(case):
    answer = {a["id"]: DEFENCE[a["text"]] for a in case["attacks"]}
    return {"id": case["id"], "answer": answer, "rules": sorted({RULE[d] for d in answer.values()})}


cases = json.load(sys.stdin)["cases"]
print(json.dumps({"family": "attack-stop", "answers": [solve(c) for c in cases]}))
