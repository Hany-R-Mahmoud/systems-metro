// Loads game/content/ (written by tools/build-content.mjs) at run time.

const defaults = {
  async fetchJson(url) {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  },
  // import() resolves against this file, fetch() against the page: use the page for both.
  importModule: (url) => import(new URL(url, globalThis.document?.baseURI ?? import.meta.url).href),
};

export async function loadContent(base, { fetchJson = defaults.fetchJson, importModule = defaults.importModule } = {}) {
  const root = base.endsWith('/') ? base : `${base}/`;
  const cache = new Map();
  const failed = new Map();

  function once(path, load) {
    if (!cache.has(path)) {
      cache.set(path, load(root + path).catch((error) => {
        cache.delete(path);
        failed.set(path, (failed.get(path) ?? 0) + 1);
        throw new Error(`Could not load ${root + path}: ${error.message}`, { cause: error });
      }));
    }
    return cache.get(path);
  }
  const json = (path) => once(path, async (url) => fetchJson(url));
  // Browsers remember a failed import, so a retry needs a new URL.
  // shortcut: a failed import inside solve.js stays failed until reload; bundle families if that shows up.
  const module = (path) => once(path, async (url) => importModule(failed.has(path) ? `${url}?r=${failed.get(path)}` : url));

  const index = await json('index.json');

  async function entry(map, list, id, what) {
    if (!Object.hasOwn(map, id)) throw new Error(`Unknown ${what} "${id}"`);
    return (await json(map[id]))[list].find((item) => item.id === id);
  }
  // The answer key calls the game's own model "This package: …"; players see the game's name.
  const source = async (id) => {
    const found = await entry(index.sources, 'ruleSources', id, 'source');
    return { ...found, publisher: found.publisher?.replace(/^This package: /, 'Systems Metro, ') };
  };

  return {
    curriculum: index.curriculum,
    // station id -> [{ family, tag, required }], only for stations with content
    stations: index.stations,
    model: index.model,
    version: index.version,
    async station(id) {
      if (!Object.hasOwn(index.stations, id)) throw new Error(`No content for station "${id}"`);
      return json(`lines/${id.split('-')[0]}/${id}.json`);
    },
    async family(name) {
      if (!Object.hasOwn(index.families, name)) throw new Error(`Unknown family "${name}"`);
      const dir = `families/${name}/`;
      const [meta, data, code] = await Promise.all([json(`${dir}family.json`), json(`${dir}cases.json`), module(`${dir}solve.js`)]);
      const { solve, generate, accepts, judge, replay } = code;
      if (typeof solve !== 'function' || typeof generate !== 'function') {
        throw new Error(`Family "${name}": solve.js must export solve and generate`);
      }
      // `data` is the whole cases.json: some templates need its top-level lists.
      return { meta, data, cases: data.cases, solve, generate, accepts, judge, replay };
    },
    rule: async (id) => entry(index.rules, 'rules', id, 'rule'),
    source,
    sources: async () => Promise.all(Object.keys(index.sources).map(source)),
  };
}
