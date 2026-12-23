const ASK = 'No role denies anything. Tap everything this user can do.';
const LABELS = {
  'read-posts': 'read posts', 'edit-posts': 'edit posts', 'delete-posts': 'delete posts', 'read-bills': 'read bills',
  'refund-bills': 'refund bills', 'read-logs': 'read logs', 'add-users': 'add users', 'ban-users': 'ban users',
};
// What each role name may plausibly grant.
const ROLES = {
  Reader: ['read-posts', 'read-bills', 'read-logs'],
  Editor: ['read-posts', 'edit-posts', 'delete-posts'],
  Auditor: ['read-bills', 'read-logs', 'read-posts'],
  Admin: ['delete-posts', 'refund-bills', 'add-users', 'ban-users'],
  Support: ['read-posts', 'ban-users', 'read-logs'],
  Billing: ['read-bills', 'refund-bills'],
};
const NAMES = ['Ana', 'Ben', 'Cy', 'Dee', 'Eve', 'Fay', 'Gus', 'Ian', 'Jo', 'Kim', 'Lee', 'Max'];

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
  const can = new Set(c.held.flatMap((role) => c.roles[role]));
  return { answer: c.actions.map((a) => a.id).filter((id) => can.has(id)), rules: ['K1104'] };
}

export function board(c) {
  const label = Object.fromEntries(c.actions.map((a) => [a.id, a.label]));
  return {
    facts: [
      ...Object.entries(c.roles).map(([role, can]) => ({ label: role, value: can.map((id) => label[id]).join(', ') })),
      { label: `${c.user} holds`, value: c.held.join(', ') || 'no role' },
    ],
  };
}

export function generate(seed, tag = 'role-grants', level = 0) {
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
  const some = (role, n) => shuffle(ROLES[role]).slice(0, n);
  let roles;
  let held;
  let shown;
  // Level 1: the two held roles overlap and the Admin role, not held, grants things the user cannot do.
  const bad = () => {
    if (shown.length > 8) return true;
    const can = new Set(held.flatMap((r) => roles[r]));
    if (can.size === shown.length) return true;
    if (telling(shown.map((a) => can.has(a)))) return true;
    if (level !== 1) return false;
    return !roles[held[0]].some((a) => roles[held[1]].includes(a)) || roles.Admin.every((a) => can.has(a));
  };
  do {
    const others = shuffle(Object.keys(ROLES).filter((r) => r !== 'Admin'));
    const names = level === 1
      ? shuffle(['Admin', ...others.slice(0, 2 + int(2))])
      : shuffle(Object.keys(ROLES)).slice(0, 3 + int(2));
    roles = Object.fromEntries(names.map((r) => [r, some(r, level === 1 && r === 'Admin' ? 3 : 1 + int(3))]));
    if (level === 1) held = shuffle(names.filter((r) => r !== 'Admin')).slice(0, 2);
    else held = int(10) === 0 ? [] : shuffle(names).slice(0, 1 + int(Math.min(3, names.length - 1)));
    const used = new Set(Object.values(roles).flat());
    const spare = shuffle(Object.keys(LABELS).filter((a) => !used.has(a)));
    const extra = spare.slice(0, Math.max(0, 5 + int(2) - used.size));
    shown = Object.keys(LABELS).filter((a) => used.has(a) || extra.includes(a));
  } while (bad());
  const actions = shown.map((id) => ({ id, label: LABELS[id] }));
  const c = { id: `role-grants-seed-${seed}`, tag, rules: ['K1104'], ask: ASK, roles, user: NAMES[int(NAMES.length)], held, actions };
  return { ...c, note: 'Which roles are held varies.', board: board(c) };
}
