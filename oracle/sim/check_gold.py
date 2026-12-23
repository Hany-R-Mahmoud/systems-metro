"""Compare the reference model with the gold answer keys. Exit 1 on any difference."""
import json
import sys
from fractions import Fraction
from pathlib import Path

sys.dont_write_bytecode = True
import model

DATA = Path(__file__).resolve().parents[2] / "data"


def load(path):
    return json.loads(path.read_text(encoding="utf-8"), parse_float=Fraction)


def check(family, solve):
    cases = load(DATA / "cases" / f"{family}.json")["cases"]
    answers = load(DATA / "expected" / f"{family}.json")["answers"]
    keys = {answer["id"]: answer for answer in answers}
    diffs = []
    if len(keys) != len(answers):
        diffs.append("duplicate ids in key")
    for case in cases:
        key = keys.pop(case["id"], None)
        if key is None:
            diffs.append(f"{case['id']}: missing from key")
            continue
        got = {"id": case["id"], **solve(case)}
        for field in sorted(got.keys() | key.keys()):
            if field not in got or field not in key:
                side = "model" if field not in got else "key"
                diffs.append(f"{case['id']}.{field}: missing from {side}")
            # type() keeps True apart from 1 and 400 apart from "400".
            elif type(got[field]) is not type(key[field]) or got[field] != key[field]:
                diffs.append(f"{case['id']}.{field}: model {got[field]!r}, key {key[field]!r}")
    diffs += [f"{case_id}: in key but not in cases" for case_id in keys]
    for diff in diffs:
        print(f"{family} {diff}")
    return f"{family}: {len(cases)} cases, {len(diffs)} differences", len(diffs)


def self_check():
    assert model.dec(Fraction(-1, 8)) == "-0.125"
    assert model.dec(Fraction(400)) == "400"
    try:
        model.dec(Fraction(1, 3))
    except ValueError:
        return
    raise AssertionError("dec accepted 1/3")


if __name__ == "__main__":
    self_check()
    results = [check("rush-hour", model.rush), check("availability", model.availability)]
    for line, _ in results:
        print(line)
    sys.exit(1 if any(count for _, count in results) else 0)
