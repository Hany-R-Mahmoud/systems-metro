// The filled `fail` sentences of a judge result, for the shell. Pure, no DOM.
import { compare } from './format.js';

export function rulingLines(family, result) {
  return result.failed.map((one) => {
    const meta = family.view.checks?.[one.id] ?? {};
    const [actual, limit] = compare({ ...one, ok: false });
    const filled = { actual, limit };
    const text = (meta.fail ?? meta.label ?? one.id).replace(/\{(actual|limit)\}/g, (_, name) => filled[name]);
    return { id: one.id, text, rule: one.rule };
  });
}
