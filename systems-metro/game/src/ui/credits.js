// Credits screen: the originality statement, the sources by publisher and the licences.
import { h } from './progress.js';
import { picture } from './frame.js';

const LICENCES = [
  ['credits.font', 'Game font', 'Atkinson Hyperlegible Next, by the Braille Institute of America. SIL Open Font License 1.1.'],
  ['credits.fontDM', 'Landing font', 'DM Sans, by the DM Sans Project Authors. SIL Open Font License 1.1.'],
  ['credits.engine', 'Engine code', "Reused from an earlier game by this game's owner. MIT licence."],
  ['credits.tool', 'Game-Anything', 'MIT licence.'],
];

// A publisher reads "Organisation, document title". Only https addresses become links.
export function groupSources(list) {
  const groups = new Map();
  for (const source of list) {
    const publisher = typeof source?.publisher === 'string' ? source.publisher : '';
    if (!publisher) continue;
    const cut = publisher.indexOf(', ');
    const name = cut < 0 ? publisher : publisher.slice(0, cut);
    const title = cut < 0 ? source.summary || publisher : publisher.slice(cut + 2);
    const url = typeof source.url === 'string' && source.url.startsWith('https://') ? source.url : null;
    if (!groups.has(name)) groups.set(name, new Map());
    const items = groups.get(name);
    // A repeated title can refer to a different document. Merge only the same
    // publisher, title and URL; retain every source note and rule scope.
    const key = JSON.stringify([title, url]);
    if (!items.has(key)) items.set(key, { title, url });
    const item = items.get(key);
    if (typeof source.summary === 'string' && source.summary && source.summary !== title) {
      item.notes = [...new Set([...(item.notes ?? []), source.summary])];
    }
    if (typeof source.scope === 'string' && source.scope) {
      item.scopes = [...new Set([...(item.scopes ?? []), source.scope])];
    }
  }
  const by = (a, b) => a.localeCompare(b, 'en');
  return [...groups].sort(([a], [b]) => by(a, b)).map(([name, items]) => ({
    name,
    items: [...items.values()].sort((a, b) => by(a.title, b.title)),
  }));
}

export function mountCredits(el, { t, sources, licences }) {
  const heading = h('h1', { class: 'sm-credits-title', tabindex: '-1' }, t('credits.title', 'Credits'));
  const list = h('div', { class: 'sm-credits-sources', 'aria-live': 'polite' },
    picture('conductor-think', { width: 96, height: 96 }) ?? '',
    h('p', {}, t('credits.loading', 'Loading the sources…')));
  const rows = licences ?? LICENCES.map(([key, name, text]) => ({
    name: t(`${key}.name`, name),
    text: t(`${key}.text`, text),
  }));

  const root = h('section', { class: 'sm-credits-screen' },
    h('div', { class: 'sm-credits-column' },
      heading,
      h('p', { class: 'sm-credits-statement' }, t('credits.original',
        'All text, diagrams and challenges in this game are original work. Facts are drawn from the sources listed at each station.')),
      h('h2', {}, t('card.sources', 'Sources')),
      h('p', {}, t('credits.sourceNotes', 'Source notes and rule scope distinguish documents with similar titles. See Sources on a station for its context.')),
      list,
      h('h2', {}, t('credits.licences', 'Licences')),
      h('dl', { class: 'sm-credits-licences' },
        ...rows.map((row) => h('div', {}, h('dt', {}, row.name), h('dd', {}, row.text))))));

  const item = ({ title, url, notes, scopes }) => h('li', {}, url
    ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', 'data-ga-action': 'source' }, title)
    : h('span', {}, title),
    ...(notes ?? []).map(note => h('small', { class: 'sm-credit-note' }, note)),
    ...(scopes?.length ? [h('small', { class: 'sm-credit-note' }, `${t('credits.scope', 'Rule scope')}: ${scopes.join('; ')}`)] : []));

  function failed() {
    // The promise is already spent, so trying again means loading the page again; the hash keeps the screen.
    const retry = h('button', { type: 'button', class: 'sm-credits-button', 'data-ga-action': 'retry' },
      t('play.retry', 'Retry'));
    retry.addEventListener('click', () => location.reload());
    list.replaceChildren(h('p', {}, t('credits.failed', "The sources couldn't be loaded.")), retry);
  }

  Promise.resolve(sources).then((loaded) => {
    const groups = groupSources(loaded);
    list.removeAttribute('aria-live'); // a long list must not be read out in full
    list.replaceChildren(...(groups.length
      ? groups.map((g) => h('div', { class: 'sm-credits-group' },
        h('h3', {}, g.name), h('ul', {}, ...g.items.map(item))))
      : [h('p', {}, t('credits.none', 'No sources are listed yet.'))]));
  }).catch(failed);

  el.append(root);
  return { destroy: () => root.remove() };
}
