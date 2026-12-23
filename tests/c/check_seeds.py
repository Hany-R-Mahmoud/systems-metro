"""python3 tests/c/check_seeds.py <family> <n>: the engine's seeded cases against the oracle."""
import json
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

sys.dont_write_bytecode = True
from check_random import oracle, same  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def choices(part):
    if part["kind"] == "toggle":
        return [False, True]
    return range(part["min"], part["max"] + 1, part["step"])


def main(family, count):
    view = json.loads((ROOT / "content/families" / family / "family.json").read_text())["view"]
    parts = view["parts"]
    run = subprocess.run(
        ["node", str(HERE / "check_engine.mjs"), "--seeds", family, str(count)],
        capture_output=True, text=True, check=True, timeout=600,
    )
    rows = json.loads(run.stdout)
    # Fractions keep long decimals apart when counting distinct cases.
    exact = json.loads(run.stdout, parse_float=Fraction)
    failures = [] if len(rows) == count else [f"got {len(rows)} seeds, wanted {count}"]
    cases = [row["case"] for row in rows]
    # Every accepted build of every seed, judged again by the oracle.
    listed = [(row["case"], entry) for row in rows for entry in row["accepts"]]
    judged = oracle(family, [{**case, "build": entry["build"]} for case, entry in listed])
    for (case, entry), answer in zip(listed, judged):
        build = entry["build"]
        if not (entry["correct"] and answer["pass"]):
            failures.append(f"{case['id']}: accepted build does not pass {build}")
        if any(build.get(part["id"]) not in choices(part) for part in parts):
            failures.append(f"{case['id']}: accepted build outside the ranges {build}")
    for row, expected in zip(rows, oracle(family, cases)):
        seed, case = row["seed"], row["case"]
        answer = {key: value for key, value in row["answer"].items() if key != "id"}
        if not same(answer, expected):
            failures.append(f"seed {seed}: engine {answer} oracle {expected}")
        if expected["pass"]:
            failures.append(f"seed {seed}: the starting build passes")
        if any(case["build"][part["id"]] not in choices(part) for part in parts):
            failures.append(f"seed {seed}: starting build outside the ranges {case['build']}")
        if not row["accepts"]:
            failures.append(f"seed {seed}: accepts() is empty")
    distinct = len({json.dumps({**row["case"], "id": None}, sort_keys=True, default=str) for row in exact})
    if distinct < 0.9 * count:
        failures.append(f"only {distinct} of {count} cases differ")
    for line in failures[:10]:
        print(line)
    print(f"{family}: {len(rows)} seeds, {distinct} distinct, {len(failures)} failures")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], int(sys.argv[2])))
