// Shared player text of the play templates.

const defaults = {
  'play.run': 'Run',
  'play.undo': 'Undo',
  'play.facts': 'Facts',
  'play.stops': 'Parts',
  'play.stop': 'Part {n} of {total}: {label}',
  'play.stopDone': 'Part {n} of {total}: {label}, filled in',
  'play.flags': 'Switches',
  'play.right': 'Right',
  'play.wrong': 'Wrong',
  'play.picked': 'Picked up {name}. Choose where it goes.',
  'play.putBack': 'Put back {name}.',
  'play.moved': 'Moved {name} to {target}.',
  'play.removed': 'Removed {name}.',
};
let shell = {};

/** A template registers its own English text from its own folder. */
export function addStrings(map) { Object.assign(defaults, map); }

/** The shell's i18n replaces texts by key; these win over the defaults. */
export function setStrings(map) { shell = { ...shell, ...map }; }

/** @returns {string} */
export function text(key, vars = {}) {
  const found = shell[key] ?? defaults[key] ?? key;
  return found.replace(/\{(\w+)\}/g, (all, name) => vars[name] ?? all);
}
