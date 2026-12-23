const ASK = 'Every action needs a login. Sort each request by the answer it gets.';
const ROLES = {
  viewer: ['read'], editor: ['read', 'edit'], author: ['read', 'edit', 'publish'],
  admin: ['read', 'edit', 'delete'], auditor: ['read', 'export'], commenter: ['read', 'comment'],
};
const NAMES = ['Ana', 'Ben', 'Cy', 'Dee', 'Eve', 'Fay', 'Gus', 'Ian', 'Jo', 'Kim', 'Lee', 'Max'];
const LOGINS = { valid: 'login valid', expired: 'login expired' };

// Items that come grouped by answer, or in a repeating turn, give the answer away.
function telling(seq) {
  const kinds = new Set(seq).size;
  if (kinds < 2 || kinds === seq.length || seq.length < 4) return false;
  return seq.filter((x, i) => i && x !== seq[i - 1]).length === kinds - 1 || seq.every((x, i) => x === seq[i % kinds]);
}

function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function solve(c) {
  const answer = {};
  for (const { id, who, action } of c.requests) {
    const { role, login } = c.people.find((p) => p.name === who);
    answer[id] = login !== 'valid' ? '401' : c.roles[role].includes(action) ? 'ok' : '403';
  }
  return { answer, rules: ['K1101', 'K1102', 'K1103'] };
}

export function board(c) {
  const title = (s) => s[0].toUpperCase() + s.slice(1);
  return {
    facts: [
      ...Object.entries(c.roles).map(([role, can]) => ({ label: `${title(role)} may`, value: can.join(', ') })),
      ...c.people.map((p) => ({ label: p.name, value: p.login === 'none' ? 'no login sent' : `${p.role}, ${LOGINS[p.login]}` })),
    ],
    items: c.requests.map((r) => ({ id: r.id, label: `${r.who}: ${r.action}` })),
  };
}

export function generate(seed, tag = 'access-verdict', level = 0) {
  const random = mulberry32(seed >>> 0);
  const int = (n) => Math.floor(random() * n);
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  let c;
  // Every answer and every person shows up. Level 1: two bad logins, one on the strongest role (admin).
  const tooEasy = () => {
    if (new Set(Object.values(solve(c).answer)).size < 3) return true;
    if (c.people.some((p) => !c.requests.some((r) => r.who === p.name))) return true;
    if (telling(Object.values(solve(c).answer))) return true;
    if (level !== 1) return false;
    const bad = c.people.filter((p) => p.login !== 'valid');
    return bad.length < 2 || !bad.some((p) => p.role === 'admin');
  };
  do {
    const picked = level === 1
      ? shuffle(['admin', ...shuffle(['viewer', 'editor', 'auditor', 'commenter']).slice(0, 1 + int(2))])
      : shuffle(Object.keys(ROLES)).slice(0, 2 + int(2));
    const roles = Object.fromEntries(picked.map((r) => [r, ROLES[r]]));
    const people = shuffle(NAMES).slice(0, 3)
      .map((name) => ({ name, role: picked[int(picked.length)], login: ['valid', 'valid', 'expired', 'none'][int(4)] }));
    const actions = [...new Set(picked.flatMap((r) => ROLES[r]))];
    const pairs = shuffle(people.flatMap((p) => actions.map((action) => ({ who: p.name, action }))));
    const requests = pairs.slice(0, 4 + int(5)).map((p, i) => ({ id: `r${i + 1}`, ...p }));
    c = { id: `access-verdict-seed-${seed}`, tag, rules: ['K1101', 'K1102', 'K1103'], ask: ASK, roles, people, requests };
  } while (tooEasy());
  return { ...c, note: 'Logins and role permissions vary from caller to caller.', board: board(c) };
}
