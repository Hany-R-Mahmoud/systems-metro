// node tests/c/check_random.mjs <n> prints { family: [{ case, solve, report }] }: n seeded random
// scenarios and builds per model kind, for check_random.py to compare with the Python oracle.
import { report, solve } from '../../systems-metro/game/src/sim/model.js';

// mulberry32, so a run can be repeated.
function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let random;
const pick = (...list) => list[Math.floor(random() * list.length)];
const count = (top, min = 0) => min + Math.floor(random() * (top - min + 1));
const flip = () => random() < 0.5;
const unit = () => pick(10, 40, 75, 100, '12.5', 250);
const ms = () => pick(1, 2, 5, 20, 50, '2.5', 120);
const rate = () => pick(100, 500, 900, 1000, 2000, 3000, '1234.5', 7000);
const ratio = () => pick('0', '0.5', '0.75', '0.8', '0.9', '0.99', '1');
const uptime = () => pick('0.9', '0.98', '0.99', '0.995', '0.999');
const budget = () => pick(0, 200, 500, 1000, 2000, 5000, 20000);
const part = (more) => ({ capacityRps: pick(300, 400, 500, 1000, '333.3'), unitCost: unit(), ...more });
const timed = () => part({ latencyMs: ms() });
const hit = () => ({ hitRatio: ratio(), latencyMs: ms(), unitCost: unit() });

// kind: [make() => [scenario, build], { check id: target it is measured against }]
const KINDS = {
  base: [
    () => [
      {
        requestsPerSecond: rate(),
        app: part({ latencyMs: ms(), availability: uptime() }),
        db: part({ latencyMs: ms(), availability: uptime() }),
        cache: hit(),
        targets: { meanLatencyMs: ms(), availability: uptime() },
      },
      { appServers: count(20), dbNodes: count(20), cache: flip() },
    ],
    { latency: 'meanLatencyMs', availability: 'availability' },
  ],
  fleet: [
    () => [
      { requestsPerSecond: rate(), small: part(), large: part({ capacityRps: pick(400, 1000, 2000) }), targets: {} },
      { small: count(8), large: count(8) },
    ],
    {},
  ],
  pool: [
    () => [
      {
        requestsPerSecond: rate(),
        app: part(),
        holdMs: ms(),
        spareShare: pick('0', '0.2', '0.25', '0.5'),
        db: { maxConnections: pick(20, 100, 200, 500) },
        targets: {},
      },
      { appServers: count(20), poolSize: count(50) },
    ],
    {},
  ],
  shards: [
    () => [
      {
        ordinaryRps: rate(),
        hot: { readsPerSecond: rate(), writesPerSecond: rate() },
        shard: part({ capacityRps: pick(1000, 2000, 5000) }),
        readMs: ms(),
        gatherMs: ms(),
        targets: { hotReadMs: pick(5, 25, 60, 200) },
      },
      { shards: count(12, 1), hotParts: count(12, 1) },
    ],
    { latency: 'hotReadMs' },
  ],
  burst: [
    () => [
      {
        normalRps: pick(100, 500, 1000),
        burstRps: pick(500, 1000, 3000, '4500.5'),
        burstSeconds: pick(10, 60, 90),
        worker: { rps: pick(50, 100, 250, '33.3'), unitCost: unit() },
        queue: { blockSize: pick(1000, 10000, 50000), unitCost: unit() },
        targets: { drainSeconds: pick(0, 30, 120, 600) },
      },
      { workers: count(30), queueBlocks: count(20) },
    ],
    { drain: 'drainSeconds' },
  ],
  zones: [
    () => [
      { requestsPerSecond: rate(), app: part(), db: part(), zone: { unitCost: unit() }, targets: {} },
      { zones: count(5, 1), appServers: count(15), dbCopies: count(15) },
    ],
    {},
  ],
  shortener: [
    () => [
      {
        readsPerSecond: rate(),
        writesPerSecond: pick(10, 100, 400, '150.5'),
        app: timed(),
        db: timed(),
        cache: hit(),
        targets: { redirectMs: pick(10, 30, 60, 200) },
      },
      { appServers: count(20), dbCopies: count(10), cache: flip() },
    ],
    { latency: 'redirectMs' },
  ],
  limiter: [
    () => [
      {
        requestsPerSecond: rate(),
        limiter: timed(),
        store: timed(),
        targets: { addedMs: pick(2, 5, 30, '3.5'), overshoot: pick(0, 10, 100, 500) },
      },
      { servers: count(20), storeNodes: count(10), batch: count(30, 1) },
    ],
    { latency: 'addedMs', overshoot: 'overshoot' },
  ],
  feed: [
    () => [
      {
        ordinary: { postsPerSecond: pick(1, 10, '2.5'), followers: pick(50, 200, 500) },
        star: { postsPerSecond: pick('0.01', '0.1', 1), followers: pick(10000, 100000) },
        feedReadsPerSecond: rate(),
        starsFollowed: count(10),
        worker: { writesPerSecond: pick(500, 1000, 5000), unitCost: unit() },
        store: part({ capacityRps: pick(1000, 5000, 20000) }),
        readMs: ms(),
        mergeMs: ms(),
        targets: { feedMs: pick(5, 25, 60, 200) },
      },
      { workers: count(30), storeNodes: count(20), mergeStars: flip() },
    ],
    { latency: 'feedMs' },
  ],
  chat: [
    () => [
      {
        connections: pick(10000, 100000, 1000000),
        messagesPerSecond: rate(),
        gateway: { connections: pick(10000, 50000), unitCost: unit() },
        partition: { unitCost: unit() },
        worker: { messagesPerSecond: pick(200, 500, 1000), unitCost: unit() },
        offlineShare: pick('0', '0.1', '0.25'),
        keepSeconds: pick(60, 3600, 86400),
        store: { messages: pick(100000, 1000000, 10000000), unitCost: unit() },
        targets: {},
      },
      { gateways: count(20), partitions: count(20, 1), workers: count(20), storeNodes: count(10) },
    ],
    {},
  ],
  notify: [
    () => [
      {
        eventsPerSecond: pick(10, 100, '12.5'),
        receivers: pick(1, 5, 20),
        repeatShare: pick('0', '0.01', '0.05', '0.1'),
        sendMs: ms(),
        checkMs: ms(),
        worker: { slots: pick(10, 50, 100), unitCost: unit() },
        record: part({ capacityRps: pick(100, 1000, 2000) }),
        targets: { repeatsPerSecond: pick(0, 1, 10, 100) },
      },
      { workers: count(30), recordNodes: count(6) },
    ],
    { repeats: 'repeatsPerSecond' },
  ],
  files: [
    () => [
      {
        storedTB: pick(1, 50, 200, '12.5'),
        copyLoss: pick('0.001', '0.01', '0.05', '0.0004'),
        storage: { unitCost: pick(1, 5, 20) },
        downloadGbps: pick(5, 40, 100, '12.5'),
        origin: { gbps: pick(5, 10, 40), latencyMs: ms(), unitCost: unit() },
        edge: hit(),
        targets: { keepChance: pick('0.99', '0.999', '0.999999', '0.999999999'), readMs: pick(10, 40, 150) },
      },
      // 16 copies of a 0.0004 loss gives a decimal that ends far past 30 places.
      { copies: pick(0, 1, 2, 3, 4, 16), originServers: count(20), edge: flip() },
    ],
    { keep: 'keepChance', latency: 'readMs' },
  ],
  complete: [
    () => [
      {
        searchesPerSecond: pick(100, 1000, 3000, '750.5'),
        keystrokes: pick(3, 5, 8, '6.5'),
        indexGB: pick(10, 100, 250, 500),
        appMs: ms(),
        node: part({ memoryGB: pick(16, 32, 64), latencyMs: ms(), availability: uptime() }),
        cache: hit(),
        targets: { answerMs: pick(10, 30, 60, 200), availability: pick('0.99', '0.999', '0.99999') },
      },
      { shards: count(20, 1), copies: count(4, 1), cache: flip() },
    ],
    { latency: 'answerMs', availability: 'availability' },
  ],
  video: [
    () => [
      {
        viewers: pick(1000, 20000, 100000, 333333),
        bitrateMbps: pick(3, 5, 8, '4.5'),
        edge: { gbps: pick(10, 40, 100), ...hit() },
        shield: hit(),
        origin: { gbps: pick(10, 20, 100), latencyMs: ms(), unitCost: unit() },
        targets: { segmentMs: pick(10, 40, 100, 300) },
      },
      { edgeSites: count(30), shield: flip(), originServers: count(20) },
    ],
    { latency: 'segmentMs' },
  ],
  lanes: [
    () => [
      {
        pagesPerSecond: pick(10, 100, 500, '12.5'),
        filesPerPage: pick(1, 6, 29, 80),
        holdSeconds: pick(1, 5, 30, '2.5'),
        roundTripMs: pick(20, 50, 100, '2.5'),
        edge: part({ connections: pick(1000, 10000, 50000), capacityRps: pick(1000, 5000, 20000) }),
        targets: { pageMs: pick(100, 300, 1000, 3000) },
      },
      { edgeServers: count(20), lanes: count(12, 1) },
    ],
    { page: 'pageMs' },
  ],
  poll: [
    () => [
      {
        partners: pick(10, 100, 1000),
        changesPerSecond: pick('0', '0.1', 1, 5, '12.5'),
        baseMs: ms(),
        itemMs: pick('0', '0.1', '0.5', 2),
        server: part(),
        targets: { waitSeconds: pick(1, 5, 30, 60), pageMs: pick(10, 50, 200, 1000) },
      },
      { servers: count(20), pollSeconds: count(60, 1), pageItems: pick(1, 7, 10, 50, 100, 500) },
    ],
    { wait: 'waitSeconds', page: 'pageMs' },
  ],
  log: [
    () => [
      {
        writesPerSecond: rate(),
        roundTripMs: ms(),
        saveMs: ms(),
        node: { messagesPerSecond: pick(500, 2000, 10000), unitCost: unit() },
        targets: { lostNodes: count(3), commitMs: pick(5, 20, 60, 200) },
      },
      { nodes: count(9, 1), batch: pick(1, count(100, 1)) },
    ],
    { survives: 'lostNodes', commit: 'commitMs' },
  ],
  traces: [
    () => [
      {
        requestsPerSecond: rate(),
        traceKB: pick(2, 10, 50, '1.5'),
        daysKept: pick(1, 7, 30),
        rarePerDay: pick(10, 100, 1000, '12.5'),
        collector: { tracesPerSecond: pick(100, 500, 1000), unitCost: unit() },
        store: { gigabytes: pick(100, 1000, 10000), unitCost: unit() },
        targets: { rareKept: pick(1, 10, 50, 200) },
      },
      { sharePercent: pick(0, 1, 5, 10, 50, 100), collectors: count(20), storeNodes: count(30) },
    ],
    { rare: 'rareKept' },
  ],
  signin: [
    () => [
      {
        loginsPerSecond: pick(1, 10, 100, '12.5'),
        activeUsers: pick(1000, 100000, 1000000),
        hashMs: pick(20, 50, '37.5', 100),
        refreshMs: ms(),
        server: { workMs: pick(1000, 4000, 8000, '2500.5'), unitCost: unit() },
        targets: { rounds: pick(100, 300, 600), signInMs: pick(100, 250, 500, 1000), tokenMinutes: pick(5, 15, 60) },
      },
      { servers: count(20), rounds: pick(10, 100, 300, 600, 1000), tokenMinutes: count(90, 1) },
    ],
    { guess: 'rounds', signIn: 'signInMs', stolen: 'tokenMinutes' },
  ],
  calls: [
    () => {
      const calls = count(6, 1);
      return [
        {
          ordersPerSecond: pick(10, 100, 500, '12.5'),
          calls,
          ownMs: ms(),
          callMs: pick(20, 50, 200, '2.5'),
          sendMs: ms(),
          server: { places: pick(10, 50, 200), unitCost: unit() },
          worker: { callsPerSecond: pick(50, 200, 1000, '333.3'), unitCost: unit() },
          targets: { replyMs: pick(50, 200, 500, 1000) },
        },
        { waits: count(calls, 1), servers: count(20), workers: count(20) },
      ];
    },
    { reply: 'replyMs' },
  ],
};

const n = Number(process.argv[2]);
if (!Number.isInteger(n) || n < 1) throw new Error('usage: node tests/c/check_random.mjs <n>');

const out = {};
for (const [index, [kind, [make, targetOf]]] of Object.entries(KINDS).entries()) {
  const family = kind === 'base' ? 'rush-hour' : `rush-${kind}`;
  random = randomFrom(index + 1);
  out[family] = Array.from({ length: n }, (_, i) => {
    const [scenario, build] = make();
    scenario.targets.budget = budget();
    const one = {
      id: `${family}-random-${i + 1}`,
      tag: family,
      synthetic: true,
      ask: 'Does this build meet every target?',
      scenario: kind === 'base' ? scenario : { model: kind, ...scenario },
      build,
    };
    // Put some targets exactly on the value measured against them.
    for (const check of report(one).checks) {
      const target = check.id === 'budget' ? 'budget' : targetOf[check.id];
      if (target && check.actual !== 'never' && random() < 0.3) one.scenario.targets[target] = check.actual;
    }
    const full = report(one);
    one.rules = [...new Set(full.checks.map((check) => check.rule))];
    return { case: one, solve: solve(one), report: full };
  });
}
process.stdout.write(`${JSON.stringify(out)}\n`);
