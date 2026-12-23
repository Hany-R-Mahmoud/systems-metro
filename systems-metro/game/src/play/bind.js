// The binding language of docs/template-views.md section 2. Pure, no DOM.
// A value that is missing behind `?` comes back as undefined and is left out of lists and objects.

const own = (o, k) => o !== null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);

/**
 * Round decimal text half up (away from zero), by text arithmetic only.
 * @param {string|number} value
 * @param {number} decimals
 * @returns {string}
 */
export function roundDecimal(value, decimals) {
  const m = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(String(value));
  if (!m) throw new Error(`$round needs a plain decimal, got ${JSON.stringify(value)}`);
  if (!Number.isInteger(decimals) || decimals < 0) throw new Error('$round needs whole decimals of 0 or more');
  const [, sign, int, frac = '', exp = '0'] = m;
  let digits = int + frac;
  let point = int.length + Number(exp);
  if (point < 1) { digits = '0'.repeat(1 - point) + digits; point = 1; }
  digits = digits.padEnd(point + decimals + 1, '0');
  let kept = BigInt(digits.slice(0, point + decimals));
  if (digits[point + decimals] >= '5') kept += 1n;
  const text = String(kept).padStart(decimals + 1, '0');
  const out = decimals ? `${text.slice(0, -decimals)}.${text.slice(-decimals)}` : text;
  return sign && kept !== 0n ? `-${out}` : out;
}

/**
 * @param {unknown} value a piece of a view
 * @param {{ case: object, solved?: object, family?: string, path?: string }} ctx
 * @returns {any} plain JSON
 */
export function bind(value, ctx) {
  const c = ctx.case;
  const fail = (path, msg) => {
    throw new Error(`family ${ctx.family ?? c?.tag ?? '?'}, case ${c?.id ?? '?'}, at ${path}: ${msg}`);
  };

  function read(ref, scope, path) {
    const optional = ref.endsWith('?');
    const [root, ...keys] = (optional ? ref.slice(0, -1) : ref).slice(1).split('.');
    let at;
    if (root === '') at = c;
    else if (own(scope, root)) at = scope[root];
    else if (root === 'solved') {
      if (ctx.solved === undefined) fail(path, `${ref} works only inside expect`);
      at = ctx.solved;
    } else fail(path, `unknown name ${ref}`);
    for (const key of keys) {
      if (!own(at, key)) {
        if (optional) return undefined;
        fail(path, `missing value ${ref}`);
      }
      at = at[key];
    }
    if (at === undefined && !optional) fail(path, `missing value ${ref}`);
    return at !== null && typeof at === 'object' ? structuredClone(at) : at;
  }

  function text(str, scope, path) {
    if (str.startsWith('$') && !str.startsWith('$$')) return read(str, scope, path);
    return str.replace(/\$\$|\{(\$[^{}]*)\}/g, (all, ref) => {
      if (all === '$$') return '$';
      const v = read(ref, scope, path);
      if (v !== null && typeof v === 'object') fail(path, `${ref} is not text`);
      return v === undefined ? '' : String(v);
    });
  }

  function list(v, scope, path) {
    const out = walk(v, scope, path);
    if (!Array.isArray(out)) fail(path, 'needs a list');
    return out;
  }

  function walk(v, scope, path) {
    if (typeof v === 'string') return text(v, scope, path);
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map((x, i) => walk(x, scope, `${path}.${i}`)).filter((x) => x !== undefined);
    if (own(v, '$each')) {
      const name = v.as ?? 'item';
      return list(v.$each, scope, `${path}.$each`)
        .map((x, i) => walk(v.item, { ...scope, [name]: x, index: i, n: i + 1 }, `${path}.item.${i}`))
        .filter((x) => x !== undefined);
    }
    if (own(v, '$range')) {
      const n = walk(v.$range, scope, `${path}.$range`);
      if (!Number.isInteger(n) || n < 0) fail(path, '$range needs a whole number of 0 or more');
      return Array.from({ length: n }, (_, i) => i + 1);
    }
    if (own(v, '$pick')) {
      const key = walk(v.$pick, scope, `${path}.$pick`);
      const hit = key !== undefined && own(v.from, String(key)) ? String(key) : 'else';
      if (!own(v.from, hit)) {
        if (key === undefined) return undefined;
        fail(path, `$pick has no entry for ${JSON.stringify(key)}`);
      }
      return walk(v.from[hit], scope, `${path}.from.${hit}`);
    }
    if (own(v, '$unique')) {
      const seen = new Map();
      for (const x of list(v.$unique, scope, `${path}.$unique`)) seen.set(JSON.stringify(x), x);
      return [...seen.values()];
    }
    if (own(v, '$concat')) {
      if (!Array.isArray(v.$concat)) fail(path, '$concat needs a list of lists');
      return v.$concat.flatMap((x, i) => list(x, scope, `${path}.$concat.${i}`));
    }
    if (own(v, '$round')) {
      const n = walk(v.$round, scope, `${path}.$round`);
      if (n === undefined) return undefined;
      try {
        return roundDecimal(n, walk(v.decimals, scope, `${path}.decimals`));
      } catch (err) {
        return fail(path, err.message);
      }
    }
    const out = {};
    for (const [key, x] of Object.entries(v)) {
      const bound = walk(x, scope, `${path}.${key}`);
      if (bound !== undefined) out[key] = bound;
    }
    return out;
  }

  return walk(value, {}, ctx.path ?? 'view');
}
