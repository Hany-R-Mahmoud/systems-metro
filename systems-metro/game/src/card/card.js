// The station card, plus the small DOM helpers the other card screens share.

export function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function button(className, action, label, onClick) {
  const node = make('button', className, label);
  node.type = 'button';
  node.dataset.gaAction = action;
  node.addEventListener('click', () => onClick?.());
  return node;
}

export function heading(tag, className, text) {
  const node = make(tag, className, text);
  node.tabIndex = -1;
  return node;
}

// The source's name, as a link only when its URL is https.
export function sourceLink(className, source) {
  const name = source?.publisher ?? '';
  if (!source?.url?.startsWith('https://')) return make('span', className, name);
  const link = make('a', className, name);
  link.href = source.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.dataset.gaAction = 'source';
  return link;
}

const luminance = hex => [1, 3, 5]
  .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

export function lineColours(node, line) {
  if (!/^#[0-9a-f]{6}$/i.test(line?.hex ?? '')) return;
  node.style.setProperty('--line', line.hex);
  // White text only where its contrast reaches 4.5:1.
  node.style.setProperty('--line-text', 1.05 / (luminance(line.hex) + 0.05) >= 4.5 ? 'var(--paper)' : 'var(--ink)');
}

export function lineBand(className, line) {
  const band = make('div', className);
  band.append(make('span', `${className}-number`, String(Number(line.id.slice(1)))), make('span', `${className}-name`, line.name));
  return band;
}

export function mountCard(el, { t, line, station, card, rules = [], sources = [], done, warmups = [], art = [], stand, picture, drawDiagram, onStart }) {
  const root = make('section', 'sm-card');
  lineColours(root, line);
  const head = make('header', 'sm-card-head');
  const ring = make('span', done ? 'sm-card-ring sm-card-ring-done' : 'sm-card-ring');
  ring.setAttribute('role', 'img');
  ring.setAttribute('aria-label', done ? t('card.done', 'Done') : t('card.notDone', 'Not done yet'));
  head.append(ring, heading('h1', 'sm-card-title', station.title));
  const band = lineBand('sm-card-band', line);
  root.append(band, head);
  el.append(root);

  if (!card) {
    root.append(make('p', 'sm-card-closed', t('card.closed', "This station isn't open yet.")));
    return { destroy: () => root.remove() };
  }

  const body = make('div', 'sm-card-body');
  const text = make('div', 'sm-card-text');
  const list = make('ul', 'sm-card-points');
  const items = card.points.map(point => make('li', '', point));
  list.append(...items);
  let pages = []; // [first, past] point of each page
  let page = 0;
  const showPage = next => {
    page = next;
    items.forEach((item, i) => { item.hidden = i < pages[page][0] || i >= pages[page][1]; });
    more.textContent = page < pages.length - 1 ? t('card.more', 'More') : t('card.back', 'Less');
  };
  const more = button('sm-card-btn sm-card-more', 'more', '', () => { showPage((page + 1) % pages.length); list.scrollTop = 0; });
  const shown = art.filter(Boolean);
  if (shown.length) {
    const row = make('div', 'sm-card-art');
    row.append(...shown);
    text.append(row);
  }
  text.append(list, more);
  if (stand) text.append(stand);
  const panel = make('div', 'sm-card-diagram');
  let visual = null;
  let shot = null;
  if (picture) {
    visual = make('div', 'sm-card-visual');
    shot = make('div', 'sm-card-picture');
    shot.append(picture);
    visual.append(shot, panel);
  }
  body.append(text, visual ?? panel);

  const dialog = make('dialog', 'sm-card-sources');
  const dialogTitle = make('h2', 'sm-card-sources-title', t('card.sources', 'Sources'));
  dialogTitle.id = 'sm-card-sources-title';
  dialog.setAttribute('aria-labelledby', dialogTitle.id);
  const entries = make('ul', 'sm-card-sources-list');
  for (const rule of rules) {
    const entry = make('li');
    const where = make('p', 'sm-card-sources-where');
    where.append(sourceLink('sm-card-link', sources.find(s => s?.id === rule.sourceId)));
    if (rule.section) where.append(make('span', '', rule.section));
    entry.append(make('p', '', rule.statement), where);
    entries.append(entry);
  }
  dialog.append(dialogTitle, entries, button('sm-card-btn', 'close', t('card.close', 'Close'), () => dialog.close()));

  const actions = make('div', 'sm-card-actions');
  const open = button('sm-card-btn', 'sources', t('card.sources', 'Sources'), () => dialog.showModal());
  dialog.addEventListener('close', () => open.focus());
  const start = button('sm-card-btn sm-card-start', 'start', t('card.start', 'Start'), onStart);
  actions.append(open, start);
  let review = null;
  if (warmups.length) {
    review = make('nav', 'sm-card-warmups');
    review.setAttribute('aria-label', t('card.warmups', 'Optional review'));
    review.append(make('span', 'sm-card-warmups-label', t('card.warmupsLabel', 'Optional review:')));
    for (const ref of warmups) {
      const link = make('a', 'sm-card-link', ref.title);
      link.href = `#/${ref.id}`;
      link.dataset.gaAction = `station:${ref.id}`;
      review.append(link);
    }
  }
  root.append(body, ...(review ? [review] : []), actions, dialog);

  // On a short phone the row of pictures is hidden (card.css), so the station's own picture moves into the line's sign,
  // and More sits between Sources and Start so that it takes no row from the text.
  const short = matchMedia('(max-width: 799px) and (max-height: 700px)');
  const own = art[0];

  // Page the points only when they really don't fit, whole points to a page, and hold the tallest page's height so the diagram stays put.
  const fit = () => {
    const row = text.querySelector('.sm-card-art');
    if (own && own.parentNode !== (short.matches ? band : row)) {
      if (short.matches) band.append(own);
      else row.prepend(own);
    }
    if (more.parentNode !== (short.matches ? actions : text)) {
      if (short.matches) actions.insertBefore(more, start);
      else list.after(more);
    }
    // The picture takes the diagram's place when the two don't fit together.
    if (visual) {
      panel.hidden = false;
      panel.hidden = shot.offsetHeight + panel.offsetHeight + parseFloat(getComputedStyle(visual).rowGap) > visual.clientHeight + 1;
    }
    list.style.minHeight = '';
    root.classList.remove('is-tight');
    more.hidden = true;
    items.forEach(item => { item.hidden = false; });
    const overflows = () => list.scrollHeight > list.clientHeight + 1;
    // Bigger pictures only where they take nothing from the text, and leave the diagram its size.
    if (row && !short.matches) {
      root.classList.add('is-roomy');
      const wraps = row.lastElementChild.offsetTop > row.firstElementChild.offsetTop;
      if (wraps || overflows() || panel.offsetHeight < 240) root.classList.remove('is-roomy');
    }
    if (!overflows()) return;
    const keep = page;
    more.hidden = false;
    let tallest = 0;
    let cut = false;
    const measure = () => {
      pages = [];
      tallest = 0;
      cut = false;
      for (let from = 0, to; from < items.length; from = to) {
        items.forEach((item, i) => { item.hidden = i !== from; });
        cut ||= overflows();
        for (to = from + 1; to < items.length; to++) {
          items[to].hidden = false;
          if (!overflows()) continue;
          items[to].hidden = true;
          break;
        }
        pages.push([from, to]);
        tallest = Math.max(tallest, list.offsetHeight);
      }
    };
    measure();
    // A single point that still doesn't fit takes the room from the pictures.
    if (cut) {
      root.classList.add('is-tight');
      measure();
    }
    list.style.minHeight = `${tallest}px`;
    showPage(Math.min(keep, pages.length - 1));
  };
  const observer = new ResizeObserver(fit);
  observer.observe(root);
  document.fonts.ready.then(fit);
  fit();
  drawDiagram?.(panel);

  return {
    destroy() {
      observer.disconnect();
      root.remove();
    },
  };
}
