// Starts the game: loads content, mounts one screen at a time and keeps the URL hash in step.
import { loadContent } from './content.js';
import { createGame } from './game.js';
import { loadStrings, t } from './i18n.js';
import { installAdapter } from './ga-adapter.js';
import { createStore } from './save.js';
import * as transfer from './seq/transfer.js';
import { lineDone, states, nextStation, stages } from './seq/station.js';
import { h, optional } from './ui/dom.js';
import { frame, loadPictures, picture } from './ui/frame.js';
import { mountHowto } from './ui/howto.js';
import { mountNotice } from './ui/notice.js';
import { mountOffline, offerInstall } from './ui/offline.js';
import { mountPlay } from './ui/play-host.js';
import { mountTopbar } from './ui/topbar.js';
import { mountLine } from './world/line.js';
import { mountMap } from './world/map.js';

const app = document.getElementById('app');
const at = (path) => new URL(path, import.meta.url);
const load = (path) => optional(at(path)).catch((error) => {
  console.warn(error);
  return null;
});

function licences() {
  const row = (key, name, text, file) => ({
    name: t(`${key}.name`, name),
    text: h('span', {}, `${t(`${key}.text`, text)} `, h('a', {
      class: 'sm-ui-link', href: `licences/${file}`, target: '_blank', rel: 'noopener noreferrer', 'data-ga-action': 'source',
    }, t('credits.full', 'Full text'))),
  });
  return [
    row('credits.font', 'Game font', 'Atkinson Hyperlegible Next, by the Braille Institute of America. SIL Open Font License 1.1.',
      '../fonts/OFL-atkinson-hyperlegible-next.txt'),
    row('credits.fontDM', 'Landing font', 'DM Sans, by the DM Sans Project Authors. SIL Open Font License 1.1.',
      '../fonts/OFL-dm-sans.txt'),
    row('credits.engine', 'Engine code', "Reused from an earlier game by this game's owner. MIT licence.", 'engine-MIT.txt'),
    row('credits.tool', 'Game-Anything', 'MIT licence.', 'game-anything-MIT.txt'),
  ];
}

async function boot() {
  await Promise.all([loadStrings(), loadPictures()]);
  let content;
  try {
    content = await loadContent(at('../content/').href);
  } catch (error) {
    console.warn(error);
    if (!navigator.onLine) return mountOffline(app, t);
    mountNotice(app, {
      title: t('app.failed', "The game couldn't load."),
      text: t('app.failedHint', 'Check the connection, then try again.'),
      actions: [{ id: 'retry', label: t('play.retry', 'Retry'), onClick: () => location.reload() }],
    });
    return;
  }

  const params = new URLSearchParams(location.search);
  const hook = params.get('hook') === '1';
  const store = createStore();
  if (hook) store.scratch(true);
  const game = createGame({ content, save: store, seed: params.has('seed') ? Number(params.get('seed')) >>> 0 : null });
  const { curriculum, stations } = content;
  const lineOf = (id) => curriculum.lines.find((line) => line.id === id);
  const statesNow = () => states(curriculum, stations, store.read());

  // --- hash ---
  const hashOf = (s) => ({
    title: '#/', map: '#/map', line: `#/${s.line}`, card: `#/${s.station}`, play: `#/${s.station}/${s.step + 1}`,
    ruling: `#/${s.station}/${s.step + 1}`, lineEnd: `#/${s.line}/done`, credits: '#/credits', progress: '#/progress',
    howto: '#/howto', network: '#/done',
  }[s.screen]);
  // Entries this page has made, so that going "up" walks the history instead of growing it.
  let index = history.state?.at ?? 0;
  const entries = [];
  entries[index] = location.hash;
  let applying = false;
  let backing = false;
  let last = null;
  let going = false; // history.go() lands later; until then the address is left alone

  function writeHash(s) {
    const hash = hashOf(s);
    const inPlay = (x) => x === 'play' || x === 'ruling';
    // Browsers keep about 50 entries and drop the oldest: walking back to a dropped one never lands. Look at the last 40.
    const earlier = entries.findLastIndex((entry, at) => entry === hash && at < index && at >= index - 40);
    // How to play leaves no entry behind when it leads somewhere new.
    const replace = (inPlay(last) && inPlay(s.screen)) || s.screen === 'lineEnd' || s.screen === 'network'
      || (last === 'howto' && earlier < 0);
    last = s.screen;
    if (applying || going || hash === location.hash) return;
    if (!replace && earlier >= 0) {
      const delta = earlier - index;
      index = earlier;
      going = true;
      history.go(delta);
      return;
    }
    if (!replace && !backing) index += 1;
    entries.length = index;
    entries[index] = hash;
    history[replace || backing ? 'replaceState' : 'pushState']({ at: index }, '', hash);
  }

  function applyHash() {
    const hash = location.hash;
    if (hash === hashOf(game.state)) return;
    applying = true;
    const [head = '', step] = hash.replace(/^#\/?/, '').split('/');
    if (head === '') game.act('open:title');
    else if (head === 'start') game.act('open:map', { start: true });
    else if (['credits', 'progress', 'howto'].includes(head)) game.act(`open:${head}`);
    else if (lineOf(head) && step === undefined) game.act(`line:${head}`);
    else if (game.act(`station:${head}`)) {
      if (stations[head]?.[Number(step) - 1]) game.act('start', { step: Number(step) - 1 });
    } else game.act('open:map');
    applying = false;
    if (location.hash !== hashOf(game.state)) history.replaceState({ at: index }, '', hashOf(game.state));
    entries[index] = location.hash;
  }
  window.addEventListener('popstate', () => {
    index = history.state?.at ?? index + 1;
    entries[index] = location.hash;
    // An address typed by hand has no position yet; without one a later history.go() overshoots.
    if (history.state?.at === undefined) history.replaceState({ at: index }, '', location.hash);
    if (!going) return applyHash();
    // Our own move arrived: the game may have gone further meanwhile, so the address follows it.
    going = false;
    writeHash(game.state);
  });

  // --- screens ---
  app.replaceChildren();
  const goBack = () => {
    backing = true;
    game.act('back');
    backing = false;
  };
  const bar = mountTopbar(app, { t, onBack: goBack, onAction: (action) => game.act(action) });
  offerInstall(app.querySelector('#sm-ui-menu'), t);
  const screen = h('div', { class: 'sm-ui-screen' });
  app.append(screen);

  const toMap = { id: 'open:map', label: t('nav.map', 'Map'), onClick: () => game.act('open:map') };
  const unavailable = (el, title) => mountNotice(el, {
    title, text: t('app.unavailable', "This screen isn't available yet."), actions: [toMap],
  });

  const SCREENS = {
    async title(el) {
      const module = await load('./world/title.js');
      const done = Object.values(statesNow()).filter((x) => x === 'done').length;
      const args = {
        t,
        title: t('title', 'Systems Metro'),
        frame: frame('title'),
        progress: { done, total: curriculum.lines.reduce((n, line) => n + line.stations.length, 0) },
        onStart: () => game.act('open:map', { start: true }),
        onCredits: () => game.act('open:credits'),
        onProgress: () => game.act('open:progress'),
      };
      if (module) {
        const view = module.mountTitle(el, args);
        // Names words already on the screen for Game-Anything's checks; nothing is added or restyled.
        el.querySelector('.sm-title-name').dataset.gaCopy = 'title';
        el.querySelector('.sm-title-about').replaceChildren(
          h('span', { 'data-ga-copy': 'subtitle' }, t('subtitle', 'A metro map of how software systems work.')), ' ',
          h('span', { 'data-ga-goal': '' }, t('title.goal', 'Read a station, then try it on a board.')));
        el.querySelector('[data-ga-action="open:map"]').dataset.gaPrompt = 'open:map';
        return view;
      }
      return mountNotice(el, {
        title: args.title,
        actions: [
          { id: 'open:map', label: t('title.start', 'Start'), onClick: args.onStart },
          { id: 'open:progress', label: t('title.progress', 'Progress'), onClick: args.onProgress },
          { id: 'open:credits', label: t('credits.title', 'Credits'), onClick: args.onCredits },
        ],
      });
    },

    map(el) {
      const hint = h('div', { class: 'sm-ui-hint' });
      function refreshGuide() {
        const next = nextStation(curriculum, stations, store.read(), store.bookmark());
        hint.replaceChildren();
        const suggested = next?.id.slice(0, 3);
        const guide = h('details', { class: 'sm-stages' }, h('summary', {}, 'Six stages'));
        for (const stage of stages) {
          const row = h('div', {}, stage.name);
          for (const n of stage.lines) {
            const line = curriculum.lines[n - 1];
            row.append(h('a', { href: `#/${line.id}` }, `${n}. ${line.name}`));
          }
          guide.append(row);
        }
        hint.append(next ? h('a', { href: `#/${next.id}` }, `Next: ${Number(suggested.slice(1))} · ${next.title}`)
          : t('map.allDone', 'All lines are done.'), guide);
        return suggested;
      }
      const suggested = refreshGuide();
      const host = h('div', { class: 'sm-ui-fill', 'data-ga-world': '' });
      el.append(h('div', { class: 'sm-ui-map' },
        h('h1', { class: 'sm-ui-hidden', tabindex: '-1' }, t('map.label', 'Metro map')),
        hint,
        host));
      const map = mountMap(host, {
        curriculum, states: statesNow(), suggested, onLine: (id) => game.act(`line:${id}`), t,
      });
      return {
        update() {
          map.update(statesNow(), refreshGuide());
        },
        destroy: () => map.destroy(),
      };
    },

    line(el, s) {
      const line = lineOf(s.line);
      const view = mountLine(el, {
        line,
        states: statesNow(),
        onStation: (id) => game.act(`station:${id}`),
        frame: frame(`line-${line.id.slice(1)}`),
        banner: picture(`line-banner-${line.id.slice(1)}`, { width: 1536, height: 512 }),
        thumbs: Object.fromEntries(line.stations.map(({ id }) => {
          const img = picture(`station-${id}`, { width: 40, height: 40 });
          if (img) img.loading = 'lazy';
          return [id, img];
        })),
        t,
      });
      el.querySelector('h1').tabIndex = -1;
      load('./ui/update.js').then((m) => m?.saveLine(line.id));
      return { update: () => view.update(statesNow()), destroy: () => view.destroy() };
    },

    async card(el, s) {
      store.bookmark(s.station);
      const line = lineOf(s.line);
      const station = line.stations.find((x) => x.id === s.station);
      const stationById = new Map(curriculum.lines.flatMap((l) => l.stations.map((x) => [x.id, x])));
      const warmups = (station.warmups ?? [])
        .map((id) => stationById.get(id))
        .filter(Boolean)
        .map(({ id, title }) => ({ id, title }));
      const data = stations[s.station] ? await content.station(s.station) : undefined;
      const rules = data ? await Promise.all(data.card.rules.map((id) => content.rule(id))) : [];
      const sources = await Promise.all(rules.map((rule) => content.source(rule.sourceId)));
      const module = await load('./card/card.js');
      const family = data && await content.family(stations[s.station][0].family).catch(() => null);
      const onStart = () => game.act('start');
      // The station's own picture, and for Workshop and Journey stations the kind of play.
      const art = [picture(`station-${s.station}`, { width: 512, height: 512 })];
      // A build station without a picture of its own shows the rush-hour one; one picture is enough.
      const rush = !art[0] && family?.meta.template === 'build' ? frame('rush-hour') : null;
      // With no picture for the kind of play, the line's picture stands in.
      let stand = null;
      if (station.play === 'workshop' || station.play === 'journey') {
        const play = picture(`play-${station.play}`, { width: 1200, height: 900 });
        play?.classList.add('sm-card-art-play');
        art.push(play);
        if (!play) stand = picture(`line-${line.id.slice(1)}`, { width: 1200, height: 900 });
        stand?.classList.add('sm-card-stand');
      }
      let alive = true;
      let board = null;
      const drawDiagram = async (panel) => {
        const found = await load('./board/board.js');
        if (!found || !alive) return;
        // `[]` presses nothing, like `false`, but the board then fills the panel instead of sizing itself.
        board = found.mountBoard(panel, { diagram: data.card.diagram, interactive: [], label: station.title });
      };
      let view;
      if (module) {
        view = module.mountCard(el, {
          t, line, station, card: data?.card, rules, sources, done: statesNow()[s.station] === 'done', warmups, art, stand, picture: rush, drawDiagram, onStart,
        });
      } else {
        el.append(h('ul', {}, ...(data?.card.points ?? []).map((point) => h('li', {}, point))));
        view = mountNotice(el, {
          title: station.title,
          actions: data ? [{ id: 'start', label: t('card.start', 'Start'), onClick: onStart }] : [toMap],
        });
      }
      return {
        destroy() {
          alive = false;
          board?.destroy();
          view.destroy();
        },
      };
    },

    play: (el, s, from) => mountPlay(el, { game, content, t, from }),

    async lineEnd(el, s) {
      const module = await load('./world/line-end.js');
      const save = store.read();
      if (!module) return unavailable(el, t('lineend.title', 'Line complete'));
      return module.mountLineEnd(el, {
        t,
        line: lineOf(s.line),
        frame: picture(`line-end-${s.line.slice(1)}`, { width: 1200, height: 900 }) ?? frame('line-end'),
        total: curriculum.lines.length,
        doneLines: curriculum.lines.filter((line) => lineDone(line, stations, save)).length,
        onMap: () => game.act('open:map'),
      });
    },

    howto: (el, s, from, fromMenu) => mountHowto(el, { t, fromMenu, onDone: () => game.act('next') }),

    async network(el) {
      const module = await load('./world/line-end.js');
      if (!module) return unavailable(el, t('network.title', 'Network complete'));
      return module.mountNetwork(el, {
        t,
        total: curriculum.lines.length,
        frame: picture('network-complete', { width: 1200, height: 900 }),
        onMap: () => game.act('next'),
      });
    },

    async progress(el) {
      const module = await load('./ui/progress.js');
      if (!module) return unavailable(el, t('progress.title', 'Progress'));
      return module.mountProgress(el, {
        t,
        store,
        transfer,
        curriculum: {
          ...curriculum,
          lines: curriculum.lines.map((line) => ({
            ...line, stations: line.stations.map((x) => ({ ...x, steps: stations[x.id] ?? [] })),
          })),
        },
        onMerged: () => showBar(game.state),
      });
    },

    async credits(el) {
      const module = await load('./ui/credits.js');
      if (!module) return unavailable(el, t('credits.title', 'Credits'));
      return module.mountCredits(el, { t, sources: content.sources(), licences: licences() });
    },
  };

  const showBar = (s) => bar.update({ screen: s.screen, unsaved: !store.isSaved() || Boolean(store.issue()) });
  const keyOf = (s) => {
    if (s.screen === 'play' || s.screen === 'ruling') return `play:${s.station}:${s.step}:${s.attempt}:${s.seed}`;
    return `${s.screen}:${s.screen === 'card' ? s.station : s.screen === 'line' ? s.line : ''}`;
  };
  let current = null;

  function render(s) {
    const key = keyOf(s);
    if (current?.key === key && !current.stale) {
      current.view?.update?.(s);
      return;
    }
    const first = current === null;
    // Start pressed on the card (not an address change): the board grows out of the card's diagram.
    // On a phone a build card may show its picture instead of the diagram.
    const from = s.screen === 'play' && !applying && current?.key.startsWith('card:')
      ? [...screen.querySelectorAll('.sm-card-diagram, .sm-card-picture')]
        .map((node) => node.getBoundingClientRect()).filter((box) => box.height).at(-1) : null;
    // The menu is on every screen but the title, so any other earlier screen means it opened How to play.
    const fromMenu = current !== null && !current.key.startsWith('title:');
    current?.view?.destroy();
    const el = h('div', { class: 'sm-ui-view' });
    screen.replaceChildren(el);
    const mine = current = { key, view: null };
    showBar(s);
    for (const prop of ['--line', '--line-accent', '--line-text']) el.style.removeProperty(prop);
    const line = ['card', 'play', 'ruling', 'lineEnd'].includes(s.screen) && lineOf(s.line);
    if (line) {
      el.style.setProperty('--line', line.hex);
      el.style.setProperty('--line-accent', line.hex);
      el.style.setProperty('--line-text', ['L04', 'L13'].includes(line.id) ? 'var(--ink)' : 'var(--paper)');
    }
    const name = s.screen === 'ruling' ? 'play' : s.screen;
    // Several moves in one go: only the last screen is worth drawing.
    Promise.resolve().then(() => (current === mine ? SCREENS[name](el, s, from, fromMenu) : null)).then((view) => {
      if (current !== mine) {
        view?.destroy();
        return;
      }
      mine.view = view;
      view?.update?.(game.state);
      if (first) return;
      const target = el.querySelector('[tabindex="-1"]') ?? el.querySelector('button, [tabindex="0"]');
      target?.focus({ preventScroll: true });
    }).catch((error) => {
      console.warn(error);
      if (current !== mine) return;
      el.replaceChildren();
      mine.view = mountNotice(el, {
        title: t('app.screenFailed', "This screen couldn't be opened."),
        actions: [{ id: 'back', label: t('nav.back', 'Back'), onClick: goBack }],
      });
    });
  }

  game.subscribe((s) => {
    render(s);
    writeHash(s);
  });
  store.onChange(() => current?.view?.update?.(game.state));
  installAdapter({ game, content, store, hook, redraw: () => { if (current) current.stale = true; } });

  if (location.hash) {
    history.replaceState({ at: index }, '', location.hash);
    applyHash();
  }
  else history.replaceState({ at: index }, '', (entries[index] = '#/'));
  if (!current) render(game.state);

  const update = await load('./ui/update.js');
  update?.registerUpdates({ t, mount: document.body });
}

boot();
