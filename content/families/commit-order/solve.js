const ASK = 'Put the events in time order, then add what the follower read returns.';
const RULES = { async: ['K605', 'K608'], on: ['K606', 'K608'], remote_apply: ['K608'] };

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function timesOf(c) {
  const followerSave = c.leaderSave + c.oneWay + c.followerSave;
  const followerApply = followerSave + c.applyDelay;
  const ok = c.replyMs + { async: c.leaderSave, on: followerSave + c.oneWay, remote_apply: followerApply + c.oneWay }[c.setting];
  return { leaderSave: c.leaderSave, followerSave, followerApply, ok, read: ok + c.readAfter };
}

export function solve(c) {
  const times = timesOf(c);
  const events = [['leader-save', times.leaderSave], ['f-save', times.followerSave], ['f-apply', times.followerApply], ['ok', times.ok]];
  const answer = events.sort((a, b) => a[1] - b[1]).map((e) => e[0]);
  answer.push(times.followerApply < times.read ? 'read-new' : 'read-old');
  return { answer, rules: RULES[c.setting], times };
}

export function generate(seed, tag = 'commit-order', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const between = (lo, hi) => lo + int(hi - lo + 1);
  let c;
  let t;
  let close;
  do {
    c = {
      id: `commit-order-seed-${seed}`, tag, rules: [], ask: ASK,
      setting: ['async', 'on', 'remote_apply'][int(level === 1 ? 2 : 3)],
      leaderSave: between(2, 9), oneWay: between(3, 30), followerSave: between(2, 15),
      applyDelay: between(2, 40), replyMs: between(1, 6), readAfter: between(1, 40),
    };
    t = timesOf(c);
    close = (c.setting === 'on' && Math.abs(c.applyDelay - c.oneWay) <= 3) || Math.abs(t.read - t.followerApply) <= 3;
  } while (new Set([t.leaderSave, t.followerSave, t.followerApply, t.ok]).size < 4
    || t.read === t.followerApply || (level === 1 && !close));
  c.rules = RULES[c.setting];
  return c;
}
