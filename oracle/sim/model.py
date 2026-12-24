"""Reference model for rush-hour (contract section 6, K7-K12), availability (K7, K8)
and the Build Under Load extensions (docs/model-extensions.md, K1301-K1324).

All arithmetic is exact: every number becomes a Fraction. Load case JSON with
parse_float=Fraction so that no value ever passes through a float.
"""
import json
import sys
from fractions import Fraction
from math import ceil, floor

# Exact decimals are written "however long"; Python otherwise stops at 4300 digits.
if hasattr(sys, "set_int_max_str_digits"):
    sys.set_int_max_str_digits(0)


def _num(value):
    if isinstance(value, float):
        raise TypeError("float input; load JSON with parse_float=Fraction")
    return Fraction(value)


def dec(fraction):
    """Plain decimal notation, no trailing zeros, no exponent."""
    value = _num(fraction)
    rest, twos, fives = value.denominator, 0, 0
    while rest % 2 == 0:
        rest, twos = rest // 2, twos + 1
    while rest % 5 == 0:
        rest, fives = rest // 5, fives + 1
    if rest != 1:
        raise ValueError(f"{value} has no finite decimal form")
    places = max(twos, fives)
    digits = str(abs(value.numerator) * 10**places // value.denominator).zfill(places + 1)
    if places:
        digits = f"{digits[:-places]}.{digits[-places:]}"
    return "-" + digits if value < 0 else digits


def _stage(availability, copies):
    """K8: up if at least one of the independent copies is up."""
    return 1 - (1 - _num(availability)) ** copies


def _whole(value):
    """Integers stay JSON integers; other values are decimal strings (contract 3.4)."""
    return int(value) if value.denominator == 1 else dec(value)


def rush(case):
    scenario, build = case["scenario"], case["build"]
    app, db, cache = scenario["app"], scenario["db"], scenario["cache"]
    targets = scenario["targets"]
    app_servers, db_nodes, cached = build["appServers"], build["dbNodes"], build["cache"]

    rps = _num(scenario["requestsPerSecond"])
    hit = _num(cache["hitRatio"]) if cached else Fraction(0)
    db_read = rps * (1 - hit)  # K9
    app_needed = ceil(rps / _num(app["capacityRps"]))  # K10
    db_needed = ceil(db_read / _num(db["capacityRps"]))

    latency = _num(app["latencyMs"]) + (1 - hit) * _num(db["latencyMs"])  # K11
    cost = app_servers * _num(app["unitCost"]) + db_nodes * _num(db["unitCost"])  # K12
    if cached:
        latency += hit * _num(cache["latencyMs"])
        cost += _num(cache["unitCost"])
    # K7; a failed cache is not counted.
    availability_ = _stage(app["availability"], app_servers) * _stage(db["availability"], db_nodes)

    result = {
        "dbReadRps": dec(db_read),
        "appServersNeeded": app_needed,
        "dbNodesNeeded": db_needed,
        "capacityOk": app_servers >= app_needed and db_nodes >= db_needed,
        "meanLatencyMs": dec(latency),
        "latencyOk": latency <= _num(targets["meanLatencyMs"]),
        "cost": _whole(cost),
        "budgetOk": cost <= _num(targets["budget"]),
        "availability": dec(availability_),
        "availabilityOk": availability_ >= _num(targets["availability"]),
    }
    result["pass"] = all(
        result[key] for key in ("capacityOk", "latencyOk", "budgetOk", "availabilityOk")
    )
    return result


def availability(case):
    total = Fraction(1)
    for stage in case["stages"]:
        total *= _stage(stage["availability"], stage["copies"])  # K7 over K8
    return {"availability": dec(total), "meetsTarget": total >= _num(case["target"])}


# Extensions. Each kind takes (scenario, build) and returns its values and its check
# rows (id, actual, op, limit, rule[, forced ok]); report() adds the budget check.

def _cost(*lines):
    """K1319: each line is (count, part); a toggle counts once when on."""
    return sum((count * _num(part["unitCost"]) for count, part in lines), Fraction(0))


def _hit(on, part):
    return _num(part["hitRatio"]) if on else Fraction(0)


def _fleet(s, b):
    rps = _num(s["requestsPerSecond"])
    sizes = {kind: _num(s[kind]["capacityRps"]) for kind in ("small", "large")}
    capacity = sum(b[kind] * size for kind, size in sizes.items())
    biggest = max((size for kind, size in sizes.items() if b[kind] > 0), default=0)
    after = capacity - biggest
    values = {"capacityRps": capacity, "afterLossRps": after,
              "cost": _cost((b["small"], s["small"]), (b["large"], s["large"]))}
    return values, [("capacity", capacity, ">=", rps, "K1321"),
                    ("oneDown", after, ">=", rps, "K1301")]


def _pool(s, b):
    rps = _num(s["requestsPerSecond"])
    needed = ceil(rps * _num(s["holdMs"]) / 1000 * (1 + _num(s["spareShare"])))
    opened = b["appServers"] * b["poolSize"]
    capacity = b["appServers"] * _num(s["app"]["capacityRps"])
    values = {"connectionsNeeded": needed, "openConnections": opened,
              "appCapacityRps": capacity, "cost": _cost((b["appServers"], s["app"]))}
    return values, [("capacity", capacity, ">=", rps, "K1321"),
                    ("enough", opened, ">=", needed, "K1302"),
                    ("dbLimit", opened, "<=", s["db"]["maxConnections"], "K1303")]


def _shards(s, b):
    shards, parts, hot = b["shards"], b["hotParts"], s["hot"]
    part_load = _num(hot["writesPerSecond"]) / parts + _num(hot["readsPerSecond"])
    hottest = _num(s["ordinaryRps"]) / shards + ceil(Fraction(parts, shards)) * part_load
    read_ms = _num(s["readMs"]) + (parts - 1) * _num(s["gatherMs"])
    values = {"hottestShardRps": hottest, "hotReadMs": read_ms,
              "cost": _cost((shards, s["shard"]))}
    return values, [("shardLoad", hottest, "<=", s["shard"]["capacityRps"], "K1305"),
                    ("latency", read_ms, "<=", s["targets"]["hotReadMs"], "K1323")]


def _burst(s, b):
    normal = _num(s["normalRps"])
    work = b["workers"] * _num(s["worker"]["rps"])
    backlog = max(Fraction(0), (_num(s["burstRps"]) - work) * _num(s["burstSeconds"]))
    holds = b["queueBlocks"] * _num(s["queue"]["blockSize"])
    if backlog == 0:
        drain = Fraction(0)
    elif work > normal:
        drain = backlog / (work - normal)
    else:
        drain = "never"
    values = {"workRps": work, "backlog": backlog, "queueHolds": holds, "drainSeconds": drain,
              "cost": _cost((b["workers"], s["worker"]), (b["queueBlocks"], s["queue"]))}
    return values, [("keepsUp", work, ">=", normal, "K1321"),
                    ("queueFits", backlog, "<=", holds, "K1306"),
                    ("drain", drain, "<=", s["targets"]["drainSeconds"], "K1307")]


def _zones(s, b):
    rps, zones = _num(s["requestsPerSecond"]), b["zones"]
    app_left = b["appServers"] - ceil(Fraction(b["appServers"], zones))  # K1308
    db_left = b["dbCopies"] - ceil(Fraction(b["dbCopies"], zones))
    app_rps = app_left * _num(s["app"]["capacityRps"])
    db_rps = db_left * _num(s["db"]["capacityRps"])
    values = {"appLeft": app_left, "dbLeft": db_left, "appLeftRps": app_rps, "dbLeftRps": db_rps,
              "cost": _cost((zones, s["zone"]), (b["appServers"], s["app"]), (b["dbCopies"], s["db"]))}
    return values, [("appZoneDown", app_rps, ">=", rps, "K1308"),
                    ("dbZoneDown", db_rps, ">=", rps, "K1308")]


def _shortener(s, b):
    app, db, cache, copies = s["app"], s["db"], s["cache"], b["dbCopies"]
    reads, writes = _num(s["readsPerSecond"]), _num(s["writesPerSecond"])
    hit = _hit(b["cache"], cache)
    db_read = reads * (1 - hit)
    node = writes + (db_read / copies if copies else db_read)  # K1304
    redirect = (_num(app["latencyMs"]) + hit * _num(cache["latencyMs"])
                + (1 - hit) * _num(db["latencyMs"]))
    values = {"dbReadRps": db_read, "dbNodeRps": node, "redirectMs": redirect,
              "cost": _cost((b["appServers"], app), (copies, db), (b["cache"], cache))}
    limit = _num(db["capacityRps"])
    return values, [
        ("appCapacity", b["appServers"] * _num(app["capacityRps"]), ">=", reads + writes, "K1321"),
        ("dbLoad", node, "<=", limit, "K1304", copies > 0 and node <= limit),
        ("latency", redirect, "<=", s["targets"]["redirectMs"], "K11"),
    ]


def _limiter(s, b):
    limiter, store, batch = s["limiter"], s["store"], b["batch"]
    rps = _num(s["requestsPerSecond"])
    store_rps = rps / batch
    overshoot = b["servers"] * (batch - 1)
    added = _num(limiter["latencyMs"]) + _num(store["latencyMs"]) / batch
    values = {"storeRps": store_rps, "overshoot": overshoot, "addedMs": added,
              "cost": _cost((b["servers"], limiter), (b["storeNodes"], store))}
    return values, [
        ("serverCapacity", b["servers"] * _num(limiter["capacityRps"]), ">=", rps, "K1321"),
        ("storeCapacity", b["storeNodes"] * _num(store["capacityRps"]), ">=", store_rps, "K1321"),
        ("latency", added, "<=", s["targets"]["addedMs"], "K1324"),
        ("overshoot", overshoot, "<=", s["targets"]["overshoot"], "K1309"),
    ]


def _feed(s, b):
    ordinary, star, merge = s["ordinary"], s["star"], b["mergeStars"]
    writes = _num(ordinary["postsPerSecond"]) * _num(ordinary["followers"])  # K1310
    if not merge:
        writes += _num(star["postsPerSecond"]) * _num(star["followers"])
    fetches = 1 + (_num(s["starsFollowed"]) if merge else 0)  # K1318
    store_rps = writes + _num(s["feedReadsPerSecond"]) * fetches
    feed_ms = _num(s["readMs"]) + (_num(s["mergeMs"]) if merge else 0)
    values = {"feedWritesPerSecond": writes, "storeRps": store_rps, "feedMs": feed_ms,
              "cost": _cost((b["workers"], s["worker"]), (b["storeNodes"], s["store"]))}
    return values, [
        ("workers", b["workers"] * _num(s["worker"]["writesPerSecond"]), ">=", writes, "K1310"),
        ("store", b["storeNodes"] * _num(s["store"]["capacityRps"]), ">=", store_rps, "K1321"),
        ("latency", feed_ms, "<=", s["targets"]["feedMs"], "K1318"),
    ]


def _chat(s, b):
    messages = _num(s["messagesPerSecond"])
    active = min(b["workers"], b["partitions"])  # K1311
    delivery = active * _num(s["worker"]["messagesPerSecond"])
    held = messages * _num(s["offlineShare"]) * _num(s["keepSeconds"])
    values = {"activeWorkers": active, "deliveryRps": delivery, "heldMessages": held,
              "cost": _cost((b["gateways"], s["gateway"]), (b["partitions"], s["partition"]),
                            (b["workers"], s["worker"]), (b["storeNodes"], s["store"]))}
    return values, [
        ("connections", b["gateways"] * _num(s["gateway"]["connections"]), ">=",
         s["connections"], "K1312"),
        ("delivery", delivery, ">=", messages, "K1311"),
        ("offline", b["storeNodes"] * _num(s["store"]["messages"]), ">=", held, "K1312"),
    ]


def _notify(s, b):
    checked = b["recordNodes"] > 0
    notices = _num(s["eventsPerSecond"]) * _num(s["receivers"])
    repeat = _num(s["repeatShare"])
    attempts = notices * (1 + repeat)
    if checked:
        work = attempts * _num(s["checkMs"]) + notices * _num(s["sendMs"])
    else:
        work = attempts * _num(s["sendMs"])
    worker_ms = b["workers"] * _num(s["worker"]["slots"]) * 1000
    repeats = Fraction(0) if checked else notices * repeat  # K1313
    values = {"noticesPerSecond": notices, "attemptsPerSecond": attempts, "workMs": work,
              "workerMs": worker_ms, "repeatsPerSecond": repeats,
              "cost": _cost((b["workers"], s["worker"]), (b["recordNodes"], s["record"]))}
    record = b["recordNodes"] * _num(s["record"]["capacityRps"])  # 0 when unchecked
    return values, [("workers", worker_ms, ">=", work, "K1134"),
                    ("record", record, ">=", attempts if checked else 0, "K1321"),
                    ("repeats", repeats, "<=", s["targets"]["repeatsPerSecond"], "K1313")]


def _files(s, b):
    origin, edge, copies = s["origin"], s["edge"], b["copies"]
    hit = _hit(b["edge"], edge)
    total = _num(s["storedTB"]) * copies
    keep = 1 - _num(s["copyLoss"]) ** copies if copies else Fraction(0)  # K1314
    origin_gbps = _num(s["downloadGbps"]) * (1 - hit)
    read_ms = hit * _num(edge["latencyMs"]) + (1 - hit) * _num(origin["latencyMs"])
    values = {"totalTB": total, "keepChance": keep, "originGbps": origin_gbps, "readMs": read_ms,
              "cost": _cost((total, s["storage"]), (b["originServers"], origin), (b["edge"], edge))}
    return values, [
        ("keep", keep, ">=", s["targets"]["keepChance"], "K1314"),
        ("origin", b["originServers"] * _num(origin["gbps"]), ">=", origin_gbps, "K1315"),
        ("latency", read_ms, "<=", s["targets"]["readMs"], "K1316"),
    ]


def _complete(s, b):
    node, cache, shards, copies = s["node"], s["cache"], b["shards"], b["copies"]
    hit = _hit(b["cache"], cache)
    requests = _num(s["searchesPerSecond"]) * _num(s["keystrokes"])  # K1317
    index_rps = requests * (1 - hit)
    shard_gb = _num(s["indexGB"]) / shards
    node_rps = index_rps / (shards * copies)
    answer_ms = (_num(s["appMs"]) + hit * _num(cache["latencyMs"])
                 + (1 - hit) * _num(node["latencyMs"]))
    up = _stage(node["availability"], copies) ** shards  # K1320
    values = {"requestsPerSecond": requests, "indexRps": index_rps, "shardGB": shard_gb,
              "nodeRps": node_rps, "answerMs": answer_ms, "availability": up,
              "cost": _cost((shards * copies, node), (b["cache"], cache))}
    targets = s["targets"]
    return values, [("memory", shard_gb, "<=", node["memoryGB"], "K1312"),
                    ("load", node_rps, "<=", node["capacityRps"], "K1317"),
                    ("latency", answer_ms, "<=", targets["answerMs"], "K1322"),
                    ("availability", up, ">=", targets["availability"], "K1320")]


def _video(s, b):
    edge, shield, origin = s["edge"], s["shield"], s["origin"]
    hit = _hit(b["edgeSites"] > 0, edge)
    middle = _hit(b["shield"], shield)
    demand = _num(s["viewers"]) * _num(s["bitrateMbps"]) / 1000
    origin_gbps = demand * (1 - hit) * (1 - middle)
    miss_ms = middle * _num(shield["latencyMs"]) + (1 - middle) * _num(origin["latencyMs"])
    segment = hit * _num(edge["latencyMs"]) + (1 - hit) * miss_ms
    values = {"demandGbps": demand, "originGbps": origin_gbps, "segmentMs": segment,
              "cost": _cost((b["edgeSites"], edge), (b["shield"], shield),
                            (b["originServers"], origin))}
    return values, [
        ("edge", b["edgeSites"] * _num(edge["gbps"]), ">=", demand, "K1315"),
        ("origin", b["originServers"] * _num(origin["gbps"]), ">=", origin_gbps, "K1315"),
        ("latency", segment, "<=", s["targets"]["segmentMs"], "K1316"),
    ]


def _lanes(s, b):
    edge, servers, lanes = s["edge"], b["edgeServers"], b["lanes"]
    pages, files = _num(s["pagesPerSecond"]), _num(s["filesPerPage"])
    opened = pages * lanes * _num(s["holdSeconds"])
    requests = pages * (files + 1)
    page_ms = _num(s["roundTripMs"]) * (3 + ceil(files / lanes))
    values = {"openConnections": opened, "requestsPerSecond": requests, "pageMs": page_ms,
              "cost": _cost((servers, edge))}
    return values, [
        ("requests", servers * _num(edge["capacityRps"]), ">=", requests, "K1321"),
        ("open", servers * _num(edge["connections"]), ">=", opened, "K1312"),
        ("page", page_ms, "<=", s["targets"]["pageMs"], "K133"),
    ]


def _poll(s, b):
    server, every, items = s["server"], b["pollSeconds"], b["pageItems"]
    pages = max(1, ceil(_num(s["changesPerSecond"]) * every / items))
    requests = _num(s["partners"]) * pages / every
    page_ms = _num(s["baseMs"]) + _num(s["itemMs"]) * items
    values = {"pagesPerPoll": pages, "requestsPerSecond": requests, "pageMs": page_ms,
              "cost": _cost((b["servers"], server))}
    return values, [
        ("capacity", b["servers"] * _num(server["capacityRps"]), ">=", requests, "K1321"),
        ("wait", every, "<=", s["targets"]["waitSeconds"], "K233"),
        ("page", page_ms, "<=", s["targets"]["pageMs"], "K234"),
    ]


def _log(s, b):
    node, nodes, batch = s["node"], b["nodes"], b["batch"]
    writes = _num(s["writesPerSecond"])
    majority = nodes // 2 + 1
    can_lose = nodes - majority
    messages = writes / batch * (nodes - 1)
    commit_ms = (batch - 1) * 1000 / writes + _num(s["saveMs"])
    if nodes > 1:
        commit_ms += _num(s["roundTripMs"])
    values = {"majority": majority, "canLose": can_lose, "leaderMessages": messages,
              "commitMs": commit_ms, "cost": _cost((nodes, node))}
    return values, [
        ("survives", can_lose, ">=", s["targets"]["lostNodes"], "K817"),
        ("leader", messages, "<=", node["messagesPerSecond"], "K831"),
        ("commit", commit_ms, "<=", s["targets"]["commitMs"], "K832"),
    ]


def _traces(s, b):
    collector, store, share = s["collector"], s["store"], _num(b["sharePercent"])
    kept = _num(s["requestsPerSecond"]) * share / 100
    stored = kept * 86400 * _num(s["daysKept"]) * _num(s["traceKB"]) / 1000000
    rare = _num(s["rarePerDay"]) * share / 100
    values = {"keptPerSecond": kept, "storedGB": stored, "rareKept": rare,
              "cost": _cost((b["collectors"], collector), (b["storeNodes"], store))}
    return values, [
        ("collect", b["collectors"] * _num(collector["tracesPerSecond"]), ">=", kept, "K1321"),
        ("store", b["storeNodes"] * _num(store["gigabytes"]), ">=", stored, "K1026"),
        ("rare", rare, ">=", s["targets"]["rareKept"], "K1030"),
    ]


def _signin(s, b):
    server, rounds, minutes = s["server"], b["rounds"], b["tokenMinutes"]
    sign_in_ms = _num(s["hashMs"]) * rounds / 100
    refreshes = _num(s["activeUsers"]) / (minutes * 60)
    work = _num(s["loginsPerSecond"]) * sign_in_ms + refreshes * _num(s["refreshMs"])
    values = {"signInMs": sign_in_ms, "refreshesPerSecond": refreshes, "workMs": work,
              "cost": _cost((b["servers"], server))}
    targets = s["targets"]
    return values, [
        ("work", b["servers"] * _num(server["workMs"]), ">=", work, "K1134"),
        ("guess", rounds, ">=", targets["rounds"], "K1107"),
        ("signIn", sign_in_ms, "<=", targets["signInMs"], "K1107"),
        ("stolen", minutes, "<=", targets["tokenMinutes"], "K1135"),
    ]


def _calls(s, b):
    server, worker, waits = s["server"], s["worker"], b["waits"]
    orders = _num(s["ordersPerSecond"])
    queued = _num(s["calls"]) - waits
    reply_ms = _num(s["ownMs"]) + waits * _num(s["callMs"]) + queued * _num(s["sendMs"])
    in_progress = orders * reply_ms / 1000
    queued_rps = orders * queued
    values = {"queued": queued, "replyMs": reply_ms, "inProgress": in_progress,
              "queuedPerSecond": queued_rps,
              "cost": _cost((b["servers"], server), (b["workers"], worker))}
    return values, [
        ("places", b["servers"] * _num(server["places"]), ">=", in_progress, "K1233"),
        ("workers", b["workers"] * _num(worker["callsPerSecond"]), ">=", queued_rps, "K1321"),
        ("reply", reply_ms, "<=", s["targets"]["replyMs"], "K1211"),
    ]


KINDS = {
    "fleet": _fleet, "pool": _pool, "shards": _shards, "burst": _burst, "zones": _zones,
    "shortener": _shortener, "limiter": _limiter, "feed": _feed, "chat": _chat,
    "notify": _notify, "files": _files, "complete": _complete, "video": _video,
    "lanes": _lanes, "poll": _poll, "log": _log, "traces": _traces, "signin": _signin,
    "calls": _calls,
}


def _base(scenario, build):
    gold = rush({"scenario": scenario, "build": build})
    targets = scenario["targets"]
    values = {k: v for k, v in gold.items() if k != "pass" and not k.endswith("Ok")}
    return values, [
        ("appCapacity", build["appServers"] * _num(scenario["app"]["capacityRps"]), ">=",
         scenario["requestsPerSecond"], "K10"),
        ("dbCapacity", build["dbNodes"] * _num(scenario["db"]["capacityRps"]), ">=",
         values["dbReadRps"], "K10"),
        ("latency", values["meanLatencyMs"], "<=", targets["meanLatencyMs"], "K11"),
        ("availability", values["availability"], ">=", targets["availability"], "K8"),
        ("budget", values["cost"], "<=", targets["budget"], "K12"),
    ]


def _text(value, cut="half"):
    """Plain decimal, exact when it ends; otherwise cut to 12 places."""
    if value == "never":
        return value
    value = _num(value)
    try:
        return dec(value)
    except ValueError:
        scaled = value * 10**12
        if cut == "half":
            whole = floor(scaled + Fraction(1, 2))
        else:
            whole = floor(scaled) if cut == "down" else ceil(scaled)
        return dec(Fraction(whole, 10**12))


def _check(check_id, actual, op, limit, rule, ok=None):
    if ok is None:
        if actual == "never":
            ok = False
        elif op == "<=":
            ok = _num(actual) <= _num(limit)
        else:
            ok = _num(actual) >= _num(limit)
    return {"id": check_id, "ok": ok, "actual": _text(actual, "down" if op == ">=" else "up"),
            "limit": _text(limit), "op": op, "rule": rule}


def report(case, build):
    scenario = case["scenario"]
    kind = scenario.get("model", "base")
    if kind == "base":
        values, rows = _base(scenario, build)
    else:
        values, rows = KINDS[kind](scenario, build)
        rows.append(("budget", values["cost"], "<=", scenario["targets"]["budget"], "K1319"))
    checks = [_check(*row) for row in rows]
    return {
        "values": {name: _text(value) for name, value in values.items()},
        "checks": checks,
        "pass": all(check["ok"] for check in checks),
    }


def solve(case):
    if case["scenario"].get("model", "base") == "base":
        return rush(case)
    result = report(case, case["build"])
    return {
        "values": result["values"],
        "checks": {check["id"]: check["ok"] for check in result["checks"]},
        "pass": result["pass"],
    }


def run_family(family, argv):
    """Entry point of oracle/families/<family>.py: cases on stdin, answers on stdout."""
    cases = json.load(sys.stdin, parse_float=Fraction)["cases"]
    answers = [
        {"id": case["id"], **(report(case, case["build"]) if "--report" in argv else solve(case))}
        for case in cases
    ]
    print(json.dumps({"family": family, "answers": answers}, indent=2))
