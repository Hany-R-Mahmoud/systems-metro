// Which case to play, plan-a section 6 and contract amendment 2.

// FNV-1a over the parts; returns an unsigned 32-bit seed.
export function hashSeed(...parts) {
  let h = 0x811c9dc5;
  for (const ch of JSON.stringify(parts)) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193);
  return h >>> 0;
}

// `first` is the step's optional case id for attempt 0. `level` 1 asks for a harder case (amendment 4).
export function pickCase(family, tag, seed, attempt, first, level = 0) {
  if (attempt > 0) {
    for (let i = 0; i < 200; i += 1) {
      const c = family.generate((seed + i) >>> 0, tag, level);
      if (c.tag === tag) return c;
    }
  } else {
    const chosen = family.cases.find((c) => c.id === first && c.tag === tag);
    if (chosen) return chosen;
  }
  const tagged = family.cases.filter((c) => c.tag === tag);
  if (!tagged.length) throw new Error(`No case with tag "${tag}"`);
  return tagged[(seed >>> 0) % tagged.length];
}
