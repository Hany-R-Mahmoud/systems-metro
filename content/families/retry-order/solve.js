const ASK = 'Put the messages in the order they get done. Leave out any that never do.';

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const state = c.messages.map((m) => ({ ...m, handed: 0, showsAt: 0, gone: false }));
  const answer = [];
  for (let now = 0; state.some((m) => !m.gone); now++) {
    let taken = false;
    for (const m of state) {
      if (m.gone || m.showsAt > now) continue;
      if (m.handed === c.tries) { m.gone = true; continue; }
      if (taken) continue;
      taken = true;
      m.handed++;
      if (m.handed > m.fails) { m.gone = true; answer.push(m.id); }
      else m.showsAt = now + c.hide;
    }
  }
  return { answer, rules: ['K720', 'K721'] };
}

export function generate(seed, tag = 'retry-order', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  for (;;) {
    const tries = level ? 2 : int(2, 3);
    const hide = int(2, 5);
    const messages = Array.from({ length: level ? int(5, 6) : int(4, 6) }, (_, i) => ({ id: `M${i + 1}`, fails: random() < 0.55 ? 0 : int(1, tries + 2) }));
    const c = { id: `retry-order-seed-${seed}`, tag, rules: ['K720', 'K721'], ask: ASK, tries, hide, messages };
    if (level && !(messages.some((m) => m.fails === tries - 1) && messages.some((m) => m.fails === tries))) continue;
    // The send order, with or without the dead ones, is never the answer.
    const done = solve(c).answer.join();
    const sent = messages.map((m) => m.id);
    if (done === sent.join() || done === sent.filter((id) => done.split(',').includes(id)).join()) continue;
    return c;
  }
}
