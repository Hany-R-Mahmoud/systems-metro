const ASK = 'Tap every planned part that is too small for this estimate.';
const RULES = ['K10', 'K1025', 'K1026', 'K1027', 'K1028'];

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const UNITS = ['Units', 'day 86,400 s · 1 KB = 1,000 B · byte = 8 bits'];
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

// Users are always 43,200 x m, so the average rate is m x requests / 2. All arithmetic stays in whole numbers.
function estimate(c) {
  const users = c.users ?? (c.accounts * c.activePct) / 100;
  const peakRate = ((users * c.requests) / 86400) * c.peak;
  const mbps = (peakRate * c.replyKB * 8) / 1000;
  const storageGB = (users * c.writeKB * c.days * c.copies) / 1000000;
  return { users, peakRate, mbps, storageGB };
}

// Every input set whose three results are round numbers.
function pools(ms, writes, days, copies, fits) {
  const rates = new Map();
  const stores = [];
  for (const m of ms) {
    const list = [];
    for (const requests of [5, 10, 20, 30, 40, 50, 60, 100]) {
      for (const peak of [2, 3, 4, 5]) {
        for (const replyKB of [2, 5, 10, 20, 50, 100, 200]) {
          const rate = (m * requests * peak) / 2;
          if (rate % 10 === 0 && rate <= 5000 && (rate * replyKB) % 1000 === 0 && rate * replyKB <= 500000) {
            list.push({ requests, peak, replyKB });
          }
        }
      }
    }
    if (!list.length) continue;
    rates.set(m, list);
    for (const writeKB of writes) {
      for (const d of days) {
        for (const n of copies) {
          const size = 43200 * m * writeKB * d * n;
          if (size % 1000000 === 0 && fits(size / 1000000)) stores.push({ m, writeKB, days: d, copies: n });
        }
      }
    }
  }
  return { rates, stores };
}

const SMALL = pools(range(2, 20), [1, 2, 5, 10, 20], [50, 100, 200, 250, 300, 400, 500], [2, 3], (gb) => gb <= 5000);

function draw({ rates, stores }, int) {
  const { m, ...store } = stores[int(stores.length)];
  const list = rates.get(m);
  return { users: 43200 * m, ...list[int(list.length)], ...store };
}

// "2.592" -> 2592, without floating point.
const toGB = (tb) => {
  const [whole, part = ''] = tb.split('.');
  return Number(whole) * 1000 + Number(part.padEnd(3, '0'));
};
const toTB = (gb) => `${Math.floor(gb / 1000)}.${String(gb % 1000).padStart(3, '0')}`.replace(/\.?0+$/, '');

export function solve(c) {
  const { peakRate, mbps, storageGB } = estimate(c);
  const need = { servers: Math.floor((peakRate + c.perServer - 1) / c.perServer), linkMbps: mbps, diskGB: storageGB };
  const answer = [];
  if (c.plan.servers < need.servers) answer.push('servers');
  if (c.plan.linkMbps < need.linkMbps) answer.push('link');
  if (toGB(c.plan.diskTB) < need.diskGB) answer.push('disk');
  return { answer, need, rules: RULES };
}

function board(c) {
  const facts = [
    ['Each day', `${commas(c.users)} users, ${c.requests} requests each`],
    ['Peak', `${c.peak} × the average`],
    ['Each reply', `${c.replyKB} KB`],
    ['Each server', `${c.perServer} requests/s`],
    ['Stored', `${c.writeKB} KB per user a day, ${c.days} days, ${c.copies} copies`],
    UNITS,
  ];
  return {
    facts: facts.map(([label, value]) => ({ label, value })),
    items: [
      { id: 'servers', label: `Servers: ${c.plan.servers}` },
      { id: 'link', label: `Link: ${c.plan.linkMbps} Mbps` },
      { id: 'disk', label: `Disk: ${c.plan.diskTB} TB` },
    ],
  };
}

export function generate(seed, tag = 'capacity-fit', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  // At level 1 a part must have room to be just under: a link of 16 Mbps or more.
  const rates = level === 1
    ? new Map([...SMALL.rates].map(([m, list]) => [m, list.filter((r) => (m * r.requests * r.peak * r.replyKB) / 250 >= 16)]))
    : SMALL.rates;
  const stores = level === 1 ? SMALL.stores.filter((s) => rates.get(s.m).length) : SMALL.stores;
  const values = draw({ rates, stores }, int);
  const { peakRate, mbps, storageGB } = estimate(values);
  // A server size that needs 2 to 40 servers, so the count can always be short.
  const count = (per) => Math.floor((peakRate + per - 1) / per);
  const sizes = [5, 10, 20, 25, 40, 50, 100, 150, 200, 250, 400, 500].filter((p) => count(p) >= 2 && count(p) <= 40);
  const perServer = sizes[int(sizes.length)];
  const servers = count(perServer);

  const parts = ['servers', 'link', 'disk'];
  for (let i = parts.length - 1; i > 0; i--) {
    const j = int(i + 1);
    [parts[i], parts[j]] = [parts[j], parts[i]];
  }
  const state = {};
  if (level === 1) {
    [state[parts[0]], state[parts[1]], state[parts[2]]] = ['exact', 'under', ['exact', 'under', 'ample'][int(3)]];
  } else {
    const short = [0, 1, 1, 1, 1, 2, 2, 2, 3, 3][int(10)];
    parts.forEach((p, i) => { state[p] = i < short ? 'short' : ['exact', 'ample', 'ample'][int(3)]; });
  }

  const underGB = (Math.ceil(storageGB / 100) - 1) * 100;
  const bytes = mbps / 8; // megabytes a second: the figure a plan in the wrong unit would cover
  const wrongUnit = (Math.floor(bytes / 8) + 1) * 8;
  const oneCopy = Math.ceil(storageGB / values.copies / 100) * 100;
  const pick = {
    servers: {
      exact: servers, under: servers - 1, ample: servers + 1 + int(3),
      short: servers - 1 - int(Math.ceil(servers / 2)),
    },
    link: {
      exact: mbps, under: mbps - 8, ample: mbps + 8 * (1 + int(10)),
      short: wrongUnit < mbps && int(2) ? wrongUnit : Math.max(8, mbps - 8 * (1 + int(4))),
    },
    disk: {
      exact: storageGB, under: underGB, ample: (Math.floor(storageGB / 100) + 1 + int(5)) * 100,
      short: oneCopy < storageGB && int(2) ? oneCopy : underGB,
    },
  };
  // A link already at its smallest step cannot be short.
  if (state.link === 'short' && pick.link.short >= mbps) pick.link.short = mbps;
  const plan = { servers: pick.servers[state.servers], linkMbps: pick.link[state.link], diskTB: toTB(pick.disk[state.disk]) };
  const c = { id: `capacity-fit-seed-${seed}`, tag, rules: RULES, ask: ASK, ...values, perServer, plan };
  return { ...c, board: board(c) };
}
