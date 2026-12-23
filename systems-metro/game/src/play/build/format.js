// Display only. Keeps 4 decimals after any leading run of 0s or 9s, and rounds away from
// meeting the target (up for "<=", down otherwise) so a missed target never looks reached.
export function shorten(value, op) {
  const text = String(value);
  const m = /^(\d+)\.(\d+)$/.exec(text);
  if (!m) return text;
  const [, whole, frac] = m;
  const keep = /^(9+|0*)/.exec(frac)[0].length + 4;
  if (frac.length <= keep) return text;
  let n = BigInt(whole + frac.slice(0, keep));
  if (op === '<=' && /[1-9]/.test(frac.slice(keep))) n += 1n;
  const digits = String(n).padStart(keep + 1, '0');
  return `${digits.slice(0, -keep)}.${digits.slice(-keep)}`.replace(/\.?0+$/, '');
}
