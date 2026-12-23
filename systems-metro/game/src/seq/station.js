// Station and line states from the save. Pure. `stations` is content.stations: id -> [{ required }].
const stepKey = (id, i) => `${id}#${i}`;

export function stationDone(stationId, stations, save) {
  const need = (stations[stationId] ?? [])
    .flatMap((step, i) => (step.required === false ? [] : [stepKey(stationId, i)]));
  return need.length > 0 && need.every((key) => save.done.includes(key));
}

// { [stationId]: 'new' | 'seen' | 'done' }. A station without content is never done.
export function states(curriculum, stations, save) {
  return Object.fromEntries(curriculum.lines.flatMap((line) => line.stations.map(({ id }) => {
    if (stationDone(id, stations, save)) return [id, 'done'];
    return [id, save.seen.includes(id) ? 'seen' : 'new'];
  })));
}

// Index of the first step not yet done, or null when there is none.
export function nextStep(stationId, stations, save) {
  const at = (stations[stationId] ?? []).findIndex((_, i) => !save.done.includes(stepKey(stationId, i)));
  return at < 0 ? null : at;
}

export function lineDone(line, stations, save) {
  return line.stations.length > 0 && line.stations.every((s) => stationDone(s.id, stations, save));
}

export function suggestedLine(curriculum, stations, save) {
  return curriculum.lines.find((line) => !lineDone(line, stations, save))?.id ?? null;
}
