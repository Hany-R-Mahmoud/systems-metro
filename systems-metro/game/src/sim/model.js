// Build Under Load: exact steady-state model (data/contract.md section 6, docs/model-extensions.md).
// No imports and no DOM: oracle/sim/sync-model.mjs copies this file into content/families/_model/.

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

function fraction(n, d) {
  if (d === 0n) throw new RangeError('division by zero');
  if (d < 0n) [n, d] = [-n, -d];
  const g = gcd(n < 0n ? -n : n, d);
  return { n: n / g, d: d / g };
}

// Numbers are read through their text, so 0.99 is exactly 99/100.
// Each is parsed once: the build search reads the same few numbers tens of thousands of times.
const parsed = new Map();
function num(value) {
  if (typeof value?.n === 'bigint') return value;
  let exact = parsed.get(value);
  if (exact) return exact;
  const match = /^(-?\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(String(value));
  if (!match) throw new TypeError(`not a decimal number: ${value}`);
  const [, whole, places = '', exponent = '0'] = match;
  const shift = Number(exponent) - places.length;
  exact = fraction(BigInt(whole + places) * 10n ** BigInt(Math.max(shift, 0)), 10n ** BigInt(Math.max(-shift, 0)));
  parsed.set(value, exact);
  return exact;
}

const add = (a, b) => ((a = num(a)), (b = num(b)), fraction(a.n * b.d + b.n * a.d, a.d * b.d));
const sub = (a, b) => ((b = num(b)), add(a, { n: -b.n, d: b.d }));
const mul = (a, b) => ((a = num(a)), (b = num(b)), fraction(a.n * b.n, a.d * b.d));
const div = (a, b) => ((b = num(b)), mul(a, fraction(b.d, b.n)));
const pow = (a, k) => ((a = num(a)), { n: a.n ** BigInt(k), d: a.d ** BigInt(k) });
const cmp = (a, b) => {
  const { n } = sub(a, b);
  return n > 0n ? 1 : n < 0n ? -1 : 0;
};
const ceil = (a) => fraction(a.n / a.d + (a.n > 0n && a.n % a.d ? 1n : 0n), 1n);

// Plain decimal notation: exact if it ends, however long, else cut to 12 places
// ('half' rounds half up, 'down' and 'up' round toward the named side).
export function dec(value, mode = 'half') {
  const { n, d } = num(value);
  let rest = d;
  let twos = 0;
  let fives = 0;
  for (; rest % 2n === 0n; twos++) rest /= 2n;
  for (; rest % 5n === 0n; fives++) rest /= 5n;
  const k = rest === 1n ? Math.max(twos, fives) : 12;
  const scaled = (n < 0n ? -n : n) * 10n ** BigInt(k);
  const over = scaled % d;
  const bump = mode === 'half' ? over * 2n >= d : over !== 0n && (mode === 'up') === n > 0n;
  const digits = scaled / d + (bump ? 1n : 0n);
  let text = String(digits).padStart(k + 1, '0');
  if (k) text = `${text.slice(0, -k)}.${text.slice(-k)}`.replace(/\.?0+$/, '');
  return n < 0n && digits ? `-${text}` : text;
}

const check = (id, actual, op, limit, rule) => ({
  id,
  ok: op === '<=' ? cmp(actual, limit) <= 0 : cmp(actual, limit) >= 0,
  actual: num(actual),
  limit: num(limit),
  op,
  rule,
});

// K8: a stage is up if at least one of its independent copies is up.
const stage = (availability, copies) => sub(1, pow(sub(1, availability), copies));

function base({ requestsPerSecond: rps, app, db, cache, targets }, { appServers = 0, dbNodes = 0, cache: cached }) {
  const build = { appServers, dbNodes, cache: cached };
  const hit = build.cache ? num(cache.hitRatio) : num(0);
  const miss = sub(1, hit);
  const dbRead = mul(rps, miss); // K9
  const appNeeded = ceil(div(rps, app.capacityRps)); // K10
  const dbNeeded = ceil(div(dbRead, db.capacityRps));
  let latency = add(app.latencyMs, mul(miss, db.latencyMs)); // K11
  let cost = add(mul(build.appServers, app.unitCost), mul(build.dbNodes, db.unitCost)); // K12
  if (build.cache) {
    latency = add(latency, mul(hit, cache.latencyMs));
    cost = add(cost, cache.unitCost);
  }
  // K7; a failed cache is not counted.
  const up = mul(stage(app.availability, build.appServers), stage(db.availability, build.dbNodes));
  return {
    values: {
      dbReadRps: dbRead,
      appServersNeeded: appNeeded,
      dbNodesNeeded: dbNeeded,
      meanLatencyMs: latency,
      cost,
      availability: up,
    },
    checks: [
      // Loads, not node counts: the screen must not show how many nodes the player has to work out.
      check('appCapacity', mul(build.appServers, app.capacityRps), '>=', rps, 'K10'),
      check('dbCapacity', mul(build.dbNodes, db.capacityRps), '>=', dbRead, 'K10'),
      check('latency', latency, '<=', targets.meanLatencyMs, 'K11'),
      check('availability', up, '>=', targets.availability, 'K8'),
      check('budget', cost, '<=', targets.budget, 'K12'),
    ],
  };
}

const max = (a, b) => num(cmp(a, b) >= 0 ? a : b);
const min = (a, b) => num(cmp(a, b) <= 0 ? a : b);
const on = (toggle) => (toggle ? 1 : 0);
// Each line is [count, part]; a toggle counts once when on.
const total = (...lines) => lines.reduce((sum, [count, part]) => add(sum, mul(count, part.unitCost)), num(0));
const budget = (cost, targets) => check('budget', cost, '<=', targets.budget, 'K1319');

function fleet({ requestsPerSecond: rps, small: s, large: l, targets }, { small = 0, large = 0 }) {
  const capacityRps = add(mul(small, s.capacityRps), mul(large, l.capacityRps));
  const biggest = [[small, s], [large, l]]
    .filter(([count]) => count > 0)
    .reduce((top, [, part]) => max(top, part.capacityRps), num(0));
  const afterLossRps = sub(capacityRps, biggest);
  const cost = total([small, s], [large, l]);
  return {
    values: { capacityRps, afterLossRps, cost },
    checks: [
      check('capacity', capacityRps, '>=', rps, 'K1321'),
      check('oneDown', afterLossRps, '>=', rps, 'K1301'),
      budget(cost, targets),
    ],
  };
}

function pool({ requestsPerSecond: rps, app, holdMs, spareShare, db, targets }, { appServers = 0, poolSize = 0 }) {
  const connectionsNeeded = ceil(mul(div(mul(rps, holdMs), 1000), add(1, spareShare)));
  const openConnections = mul(appServers, poolSize);
  const appCapacityRps = mul(appServers, app.capacityRps);
  const cost = total([appServers, app]);
  return {
    values: { connectionsNeeded, openConnections, appCapacityRps, cost },
    checks: [
      check('capacity', appCapacityRps, '>=', rps, 'K1321'),
      check('enough', openConnections, '>=', connectionsNeeded, 'K1302'),
      check('dbLimit', openConnections, '<=', db.maxConnections, 'K1303'),
      budget(cost, targets),
    ],
  };
}

function shards({ ordinaryRps, hot, shard, readMs, gatherMs, targets }, { shards: count = 0, hotParts = 0 }) {
  const partsOnOne = ceil(div(hotParts, count));
  const perPart = add(div(hot.writesPerSecond, hotParts), hot.readsPerSecond);
  const hottestShardRps = add(div(ordinaryRps, count), mul(partsOnOne, perPart));
  const hotReadMs = add(readMs, mul(sub(hotParts, 1), gatherMs));
  const cost = total([count, shard]);
  return {
    values: { hottestShardRps, hotReadMs, cost },
    checks: [
      check('shardLoad', hottestShardRps, '<=', shard.capacityRps, 'K1305'),
      check('latency', hotReadMs, '<=', targets.hotReadMs, 'K1323'),
      budget(cost, targets),
    ],
  };
}

function burst({ normalRps, burstRps, burstSeconds, worker, queue, targets }, { workers = 0, queueBlocks = 0 }) {
  const workRps = mul(workers, worker.rps);
  const backlog = max(0, mul(sub(burstRps, workRps), burstSeconds));
  const queueHolds = mul(queueBlocks, queue.blockSize);
  let drainSeconds = num(0);
  if (cmp(backlog, 0) > 0) drainSeconds = cmp(workRps, normalRps) > 0 ? div(backlog, sub(workRps, normalRps)) : 'never';
  const cost = total([workers, worker], [queueBlocks, queue]);
  return {
    values: { workRps, backlog, queueHolds, drainSeconds, cost },
    checks: [
      check('keepsUp', workRps, '>=', normalRps, 'K1321'),
      check('queueFits', backlog, '<=', queueHolds, 'K1306'),
      drainSeconds === 'never'
        ? { id: 'drain', ok: false, actual: 'never', limit: num(targets.drainSeconds), op: '<=', rule: 'K1307' }
        : check('drain', drainSeconds, '<=', targets.drainSeconds, 'K1307'),
      budget(cost, targets),
    ],
  };
}

function zones({ requestsPerSecond: rps, app, db, zone, targets }, { zones: count = 0, appServers = 0, dbCopies = 0 }) {
  const left = (copies) => sub(copies, ceil(div(copies, count)));
  const appLeft = left(appServers);
  const dbLeft = left(dbCopies);
  const appLeftRps = mul(appLeft, app.capacityRps);
  const dbLeftRps = mul(dbLeft, db.capacityRps);
  const cost = total([count, zone], [appServers, app], [dbCopies, db]);
  return {
    values: { appLeft, dbLeft, appLeftRps, dbLeftRps, cost },
    checks: [
      check('appZoneDown', appLeftRps, '>=', rps, 'K1308'),
      check('dbZoneDown', dbLeftRps, '>=', rps, 'K1308'),
      budget(cost, targets),
    ],
  };
}

function shortener(S, { appServers = 0, dbCopies = 0, cache: cached }) {
  const { readsPerSecond: reads, writesPerSecond: writes, app, db, cache, targets } = S;
  const hit = num(cached ? cache.hitRatio : 0);
  const miss = sub(1, hit);
  const dbReadRps = mul(reads, miss);
  const dbNodeRps = add(writes, dbCopies > 0 ? div(dbReadRps, dbCopies) : dbReadRps);
  const redirectMs = add(app.latencyMs, add(mul(hit, cache.latencyMs), mul(miss, db.latencyMs)));
  const cost = total([appServers, app], [dbCopies, db], [on(cached), cache]);
  const dbLoad = check('dbLoad', dbNodeRps, '<=', db.capacityRps, 'K1304');
  return {
    values: { dbReadRps, dbNodeRps, redirectMs, cost },
    checks: [
      check('appCapacity', mul(appServers, app.capacityRps), '>=', add(reads, writes), 'K1321'),
      { ...dbLoad, ok: dbLoad.ok && dbCopies > 0 },
      check('latency', redirectMs, '<=', targets.redirectMs, 'K11'),
      budget(cost, targets),
    ],
  };
}

function limiter(S, { servers = 0, storeNodes = 0, batch = 0 }) {
  const { requestsPerSecond: rps, limiter: server, store, targets } = S;
  const storeRps = div(rps, batch);
  const overshoot = mul(servers, sub(batch, 1));
  const addedMs = add(server.latencyMs, div(store.latencyMs, batch));
  const cost = total([servers, server], [storeNodes, store]);
  return {
    values: { storeRps, overshoot, addedMs, cost },
    checks: [
      check('serverCapacity', mul(servers, server.capacityRps), '>=', rps, 'K1321'),
      check('storeCapacity', mul(storeNodes, store.capacityRps), '>=', storeRps, 'K1321'),
      check('latency', addedMs, '<=', targets.addedMs, 'K1324'),
      check('overshoot', overshoot, '<=', targets.overshoot, 'K1309'),
      budget(cost, targets),
    ],
  };
}

function feed(S, { workers = 0, storeNodes = 0, mergeStars }) {
  const { ordinary, star, feedReadsPerSecond: reads, starsFollowed, worker, store, readMs, mergeMs, targets } = S;
  const starWrites = mergeStars ? 0 : mul(star.postsPerSecond, star.followers);
  const feedWritesPerSecond = add(mul(ordinary.postsPerSecond, ordinary.followers), starWrites);
  const storeRps = add(feedWritesPerSecond, mul(reads, add(1, mergeStars ? starsFollowed : 0)));
  const feedMs = add(readMs, mergeStars ? mergeMs : 0);
  const cost = total([workers, worker], [storeNodes, store]);
  return {
    values: { feedWritesPerSecond, storeRps, feedMs, cost },
    checks: [
      check('workers', mul(workers, worker.writesPerSecond), '>=', feedWritesPerSecond, 'K1310'),
      check('store', mul(storeNodes, store.capacityRps), '>=', storeRps, 'K1321'),
      check('latency', feedMs, '<=', targets.feedMs, 'K1318'),
      budget(cost, targets),
    ],
  };
}

function chat(S, { gateways = 0, partitions = 0, workers = 0, storeNodes = 0 }) {
  const { connections, messagesPerSecond: messages, gateway, partition, worker, store, targets } = S;
  // Order allows one worker per partition, so workers beyond the partition count sit idle.
  const activeWorkers = min(workers, partitions);
  const deliveryRps = mul(activeWorkers, worker.messagesPerSecond);
  const heldMessages = mul(mul(messages, S.offlineShare), S.keepSeconds);
  const cost = total([gateways, gateway], [partitions, partition], [workers, worker], [storeNodes, store]);
  return {
    values: { activeWorkers, deliveryRps, heldMessages, cost },
    checks: [
      check('connections', mul(gateways, gateway.connections), '>=', connections, 'K1312'),
      check('delivery', deliveryRps, '>=', messages, 'K1311'),
      check('offline', mul(storeNodes, store.messages), '>=', heldMessages, 'K1312'),
      budget(cost, targets),
    ],
  };
}

function notify(S, { workers = 0, recordNodes = 0 }) {
  const { eventsPerSecond, receivers, repeatShare, sendMs, checkMs, worker, record, targets } = S;
  const checked = recordNodes > 0;
  const noticesPerSecond = mul(eventsPerSecond, receivers);
  const attemptsPerSecond = mul(noticesPerSecond, add(1, repeatShare));
  const workMs = checked
    ? add(mul(attemptsPerSecond, checkMs), mul(noticesPerSecond, sendMs))
    : mul(attemptsPerSecond, sendMs);
  const workerMs = mul(mul(workers, worker.slots), 1000);
  const repeatsPerSecond = checked ? num(0) : mul(noticesPerSecond, repeatShare);
  const cost = total([workers, worker], [recordNodes, record]);
  return {
    values: { noticesPerSecond, attemptsPerSecond, workMs, workerMs, repeatsPerSecond, cost },
    checks: [
      check('workers', workerMs, '>=', workMs, 'K1134'),
      checked
        ? check('record', mul(recordNodes, record.capacityRps), '>=', attemptsPerSecond, 'K1321')
        : check('record', 0, '>=', 0, 'K1321'),
      check('repeats', repeatsPerSecond, '<=', targets.repeatsPerSecond, 'K1313'),
      budget(cost, targets),
    ],
  };
}

function files(S, { copies = 0, originServers = 0, edge: edged }) {
  const { storedTB, copyLoss, storage, downloadGbps, origin, edge, targets } = S;
  const hit = num(edged ? edge.hitRatio : 0);
  const miss = sub(1, hit);
  const totalTB = mul(storedTB, copies);
  const keepChance = sub(1, pow(copyLoss, copies));
  const originGbps = mul(downloadGbps, miss);
  const readMs = add(mul(hit, edge.latencyMs), mul(miss, origin.latencyMs));
  const cost = total([totalTB, storage], [originServers, origin], [on(edged), edge]);
  return {
    values: { totalTB, keepChance, originGbps, readMs, cost },
    checks: [
      check('keep', keepChance, '>=', targets.keepChance, 'K1314'),
      check('origin', mul(originServers, origin.gbps), '>=', originGbps, 'K1315'),
      check('latency', readMs, '<=', targets.readMs, 'K1316'),
      budget(cost, targets),
    ],
  };
}

function complete(S, { shards: count = 0, copies = 0, cache: cached }) {
  const { searchesPerSecond, keystrokes, indexGB, appMs, node, cache, targets } = S;
  const hit = num(cached ? cache.hitRatio : 0);
  const miss = sub(1, hit);
  const requestsPerSecond = mul(searchesPerSecond, keystrokes);
  const indexRps = mul(requestsPerSecond, miss);
  const shardGB = div(indexGB, count);
  const nodeRps = div(indexRps, mul(count, copies));
  const answerMs = add(appMs, add(mul(hit, cache.latencyMs), mul(miss, node.latencyMs)));
  const availability = pow(stage(node.availability, copies), count);
  const cost = total([mul(count, copies), node], [on(cached), cache]);
  return {
    values: { requestsPerSecond, indexRps, shardGB, nodeRps, answerMs, availability, cost },
    checks: [
      check('memory', shardGB, '<=', node.memoryGB, 'K1312'),
      check('load', nodeRps, '<=', node.capacityRps, 'K1317'),
      check('latency', answerMs, '<=', targets.answerMs, 'K1322'),
      check('availability', availability, '>=', targets.availability, 'K1320'),
      budget(cost, targets),
    ],
  };
}

function video(S, { edgeSites = 0, shield: shielded, originServers = 0 }) {
  const { viewers, bitrateMbps, edge, shield, origin, targets } = S;
  const hit = num(edgeSites > 0 ? edge.hitRatio : 0);
  const middle = num(shielded ? shield.hitRatio : 0);
  const demandGbps = div(mul(viewers, bitrateMbps), 1000);
  const originGbps = mul(mul(demandGbps, sub(1, hit)), sub(1, middle));
  const missMs = add(mul(middle, shield.latencyMs), mul(sub(1, middle), origin.latencyMs));
  const segmentMs = add(mul(hit, edge.latencyMs), mul(sub(1, hit), missMs));
  const cost = total([edgeSites, edge], [on(shielded), shield], [originServers, origin]);
  return {
    values: { demandGbps, originGbps, segmentMs, cost },
    checks: [
      check('edge', mul(edgeSites, edge.gbps), '>=', demandGbps, 'K1315'),
      check('origin', mul(originServers, origin.gbps), '>=', originGbps, 'K1315'),
      check('latency', segmentMs, '<=', targets.segmentMs, 'K1316'),
      budget(cost, targets),
    ],
  };
}

function lanes(S, { edgeServers = 0, lanes: perVisitor = 0 }) {
  const { pagesPerSecond, filesPerPage, holdSeconds, roundTripMs, edge, targets } = S;
  const openConnections = mul(mul(pagesPerSecond, perVisitor), holdSeconds);
  const requestsPerSecond = mul(pagesPerSecond, add(filesPerPage, 1));
  const pageMs = mul(roundTripMs, add(3, ceil(div(filesPerPage, perVisitor))));
  const cost = total([edgeServers, edge]);
  return {
    values: { openConnections, requestsPerSecond, pageMs, cost },
    checks: [
      check('requests', mul(edgeServers, edge.capacityRps), '>=', requestsPerSecond, 'K1321'),
      check('open', mul(edgeServers, edge.connections), '>=', openConnections, 'K1312'),
      check('page', pageMs, '<=', targets.pageMs, 'K133'),
      budget(cost, targets),
    ],
  };
}

function poll(S, { servers = 0, pollSeconds = 0, pageItems = 0 }) {
  const { partners, changesPerSecond, baseMs, itemMs, server, targets } = S;
  const pagesPerPoll = max(1, ceil(div(mul(changesPerSecond, pollSeconds), pageItems)));
  const requestsPerSecond = div(mul(partners, pagesPerPoll), pollSeconds);
  const pageMs = add(baseMs, mul(itemMs, pageItems));
  const cost = total([servers, server]);
  return {
    values: { pagesPerPoll, requestsPerSecond, pageMs, cost },
    checks: [
      check('capacity', mul(servers, server.capacityRps), '>=', requestsPerSecond, 'K1321'),
      check('wait', pollSeconds, '<=', targets.waitSeconds, 'K233'),
      check('page', pageMs, '<=', targets.pageMs, 'K234'),
      budget(cost, targets),
    ],
  };
}

function log(S, { nodes = 0, batch = 0 }) {
  const { writesPerSecond, roundTripMs, saveMs, node, targets } = S;
  const majority = num(Math.floor(nodes / 2) + 1);
  const canLose = sub(nodes, majority);
  const leaderMessages = mul(div(writesPerSecond, batch), sub(nodes, 1));
  const fillMs = div(mul(sub(batch, 1), 1000), writesPerSecond);
  const commitMs = add(add(fillMs, saveMs), nodes > 1 ? roundTripMs : 0);
  const cost = total([nodes, node]);
  return {
    values: { majority, canLose, leaderMessages, commitMs, cost },
    checks: [
      check('survives', canLose, '>=', targets.lostNodes, 'K817'),
      check('leader', leaderMessages, '<=', node.messagesPerSecond, 'K831'),
      check('commit', commitMs, '<=', targets.commitMs, 'K832'),
      budget(cost, targets),
    ],
  };
}

function traces(S, { sharePercent = 0, collectors = 0, storeNodes = 0 }) {
  const { requestsPerSecond: rps, traceKB, daysKept, rarePerDay, collector, store, targets } = S;
  const keptPerSecond = div(mul(rps, sharePercent), 100);
  const storedGB = div(mul(mul(mul(keptPerSecond, 86400), daysKept), traceKB), 1000000);
  const rareKept = div(mul(rarePerDay, sharePercent), 100);
  const cost = total([collectors, collector], [storeNodes, store]);
  return {
    values: { keptPerSecond, storedGB, rareKept, cost },
    checks: [
      check('collect', mul(collectors, collector.tracesPerSecond), '>=', keptPerSecond, 'K1321'),
      check('store', mul(storeNodes, store.gigabytes), '>=', storedGB, 'K1026'),
      check('rare', rareKept, '>=', targets.rareKept, 'K1030'),
      budget(cost, targets),
    ],
  };
}

function signin(S, { servers = 0, rounds = 0, tokenMinutes = 0 }) {
  const { loginsPerSecond, activeUsers, hashMs, refreshMs, server, targets } = S;
  const signInMs = div(mul(hashMs, rounds), 100);
  const refreshesPerSecond = div(activeUsers, mul(tokenMinutes, 60));
  const workMs = add(mul(loginsPerSecond, signInMs), mul(refreshesPerSecond, refreshMs));
  const cost = total([servers, server]);
  return {
    values: { signInMs, refreshesPerSecond, workMs, cost },
    checks: [
      check('work', mul(servers, server.workMs), '>=', workMs, 'K1134'),
      check('guess', rounds, '>=', targets.rounds, 'K1107'),
      check('signIn', signInMs, '<=', targets.signInMs, 'K1107'),
      check('stolen', tokenMinutes, '<=', targets.tokenMinutes, 'K1135'),
      budget(cost, targets),
    ],
  };
}

function calls(S, { waits = 0, servers = 0, workers = 0 }) {
  const { ordersPerSecond, ownMs, callMs, sendMs, server, worker, targets } = S;
  const queued = sub(S.calls, waits);
  const replyMs = add(ownMs, add(mul(waits, callMs), mul(queued, sendMs)));
  const inProgress = div(mul(ordersPerSecond, replyMs), 1000);
  const queuedPerSecond = mul(ordersPerSecond, queued);
  const cost = total([servers, server], [workers, worker]);
  return {
    values: { queued, replyMs, inProgress, queuedPerSecond, cost },
    checks: [
      check('places', mul(servers, server.places), '>=', inProgress, 'K1233'),
      check('workers', mul(workers, worker.callsPerSecond), '>=', queuedPerSecond, 'K1321'),
      check('reply', replyMs, '<=', targets.replyMs, 'K1211'),
      budget(cost, targets),
    ],
  };
}

// One entry per scenario.model: (scenario, build) => { values, checks }, all numbers still exact
// (except the string "never" for a backlog that never drains).
const KINDS = { base, fleet, pool, shards, burst, zones, shortener, limiter, feed, chat, notify, files, complete, video, lanes, poll, log, traces, signin, calls };

const kindOf = (c) => c.scenario.model ?? 'base';

function run(c, build) {
  const kind = kindOf(c);
  if (!Object.hasOwn(KINDS, kind)) throw new Error(`unknown model: ${kind}`);
  return KINDS[kind](c.scenario, build);
}

export function report(c, build = c.build) {
  const { values, checks } = run(c, build);
  const text = (value, mode) => (value === 'never' ? value : dec(value, mode));
  return {
    values: Object.fromEntries(Object.entries(values).map(([name, value]) => [name, text(value)])),
    // A rounded `actual` leans away from the limit, so a failed check never reads as met.
    checks: checks.map((one) => ({
      ...one,
      actual: text(one.actual, one.op === '>=' ? 'down' : 'up'),
      limit: dec(one.limit),
    })),
    pass: checks.every((one) => one.ok),
  };
}

export function solve(c) {
  const { values, checks } = run(c, c.build);
  const ok = Object.fromEntries(checks.map((one) => [one.id, one.ok]));
  const pass = checks.every((one) => one.ok);
  if (kindOf(c) !== 'base') return { values: report(c).values, checks: ok, pass };
  // The base gold keys keep integers.
  const whole = (value) => (value.d === 1n ? Number(value.n) : dec(value));
  return {
    dbReadRps: dec(values.dbReadRps),
    appServersNeeded: whole(values.appServersNeeded),
    dbNodesNeeded: whole(values.dbNodesNeeded),
    capacityOk: ok.appCapacity && ok.dbCapacity,
    meanLatencyMs: dec(values.meanLatencyMs),
    latencyOk: ok.latency,
    cost: whole(values.cost),
    budgetOk: ok.budget,
    availability: dec(values.availability),
    availabilityOk: ok.availability,
    pass,
  };
}

// Walks the builds inside `ranges` in field order. `dear(result)` says a build costs too much;
// `take(build, result)` sees each complete build that does not, and returns true to end the search.
// ranges: { field: [min, max, step] } for a count, { field: [false, true] } for a toggle.
function walk(c, ranges, dear, take) {
  const fields = Object.entries(ranges).map(([field, range]) => {
    if (typeof range[0] === 'boolean') return [field, range];
    const [min, top, step = 1] = range;
    return [field, Array.from({ length: Math.floor((top - min) / step) + 1 }, (_, i) => min + i * step)];
  });
  // Fields not chosen yet stay at their lowest value.
  const build = Object.fromEntries(fields.map(([field, values]) => [field, values[0]]));
  const search = (at) => {
    const [field, values] = fields[at];
    for (const value of values) {
      build[field] = value;
      const result = run(c, build);
      // Cost never falls as a field grows (unit costs are 0 or more; a field without a part keeps cost flat),
      // so higher values cost too much too.
      if (dear(result)) break;
      if (at + 1 < fields.length ? search(at + 1) : take(build, result)) return true;
    }
    build[field] = values[0];
    return false;
  };
  search(0);
}

const inBudget = ({ checks }) => checks.find((one) => one.id === 'budget').ok;

// The first build inside `ranges` that passes, or null.
export function findPass(c, ranges) {
  let found = null;
  walk(c, ranges, (result) => !inBudget(result), (build, { checks }) => {
    if (checks.every((one) => one.ok)) found = { ...build };
    return found !== null;
  });
  return found;
}

// The passing build with the lowest cost inside `ranges`, whatever the case's budget, or null.
export function cheapestPass(c, ranges) {
  let best = null;
  let cost;
  // Builds within the case's budget go first: that bounds the search early and cannot change the answer.
  for (const tryFirst of [inBudget, () => true]) {
    walk(
      c,
      ranges,
      (result) => (best ? cmp(result.values.cost, cost) >= 0 : !tryFirst(result)),
      (build, { values, checks }) => {
        if (checks.every((one) => one.id === 'budget' || one.ok)) [best, cost] = [{ ...build }, values.cost];
        return false;
      },
    );
    if (best) break;
  }
  return best;
}

// The level 1 form of a case: the budget is the cheapest passing cost, so only builds with no waste pass.
export function harden(c, ranges) {
  const budget = Number(dec(run(c, cheapestPass(c, ranges)).values.cost));
  const hard = {
    ...c,
    id: `${c.id}-level-1`,
    ask: 'The budget has no slack now. Change the build until every target is met.',
    scenario: { ...c.scenario, targets: { ...c.scenario.targets, budget } },
  };
  if (report(hard).pass) {
    hard.build = Object.entries(ranges)
      .filter(([, range]) => typeof range[0] !== 'boolean')
      .flatMap(([field, [min, top, step = 1]]) =>
        [c.build[field] - step, c.build[field] + step]
          .filter((count) => count >= min && count <= top)
          .map((count) => ({ ...c.build, [field]: count })),
      )
      .find((build) => !report(hard, build).pass);
  }
  return hard;
}

// The load values a generator draws from: the upper half of its list on a revisit.
export const loads = (list, level) => (level ? list.slice(Math.floor(list.length / 2)) : list);

export function judge(c, answer) {
  const full = report(c, answer);
  const failed = full.checks.filter((one) => !one.ok).map(({ ok, ...rest }) => rest);
  return { correct: full.pass, failed, report: full };
}
