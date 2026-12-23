// Progress screen: what is done, export a transfer code, import one.
import { picture } from './frame.js';

export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

// A station is done when every required step is in `done`; a line when all its stations are.
export function doneCounts(curriculum, done) {
  const set = new Set(done);
  const out = { stations: 0, stationTotal: 0, lines: 0, lineTotal: curriculum.lines.length };
  for (const line of curriculum.lines) {
    let n = 0;
    for (const station of line.stations) {
      // shortcut: a station that lists no steps counts as one step; pass `steps` for multi-step stations
      const need = (station.steps ?? [{}])
        .flatMap((step, i) => (step.required === false ? [] : [`${station.id}#${i}`]));
      if (need.length && need.every((id) => set.has(id))) n += 1;
    }
    out.stations += n;
    out.stationTotal += line.stations.length;
    if (line.stations.length && n === line.stations.length) out.lines += 1;
  }
  return out;
}

export function addedCounts(before, after, summary) {
  const a = summary(before);
  const b = summary(after);
  return {
    stations: b.stations - a.stations,
    steps: b.steps - a.steps,
    families: Object.entries(after.best).filter(([f, n]) => n > (before.best[f] ?? 0)).length,
  };
}

export function mountProgress(el, { t, store, curriculum, transfer, onMerged }) {
  const button = (action, label, primary) => h('button', {
    type: 'button',
    class: primary ? 'sm-progress-button sm-progress-primary' : 'sm-progress-button',
    'data-ga-action': action,
  }, label);
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] ?? m);
  const numbers = (rows) => h('dl', { class: 'sm-progress-numbers' },
    ...rows.map(([label, n]) => h('div', {}, h('dt', {}, label), h('dd', {}, String(n)))));
  const live = () => h('p', { class: 'sm-progress-status', role: 'status' });

  const heading = h('h1', { class: 'sm-progress-title', tabindex: '-1' }, t('progress.title', 'Progress'));
  const stationLine = h('p', { class: 'sm-progress-count' });
  const lineLine = h('p', { class: 'sm-progress-count' });
  // Shown only while there is nothing to show.
  const empty = picture('empty', { width: 1200, height: 900 });
  const warning = h('div', { class: 'sm-progress-warning', role: 'alert' });

  const exportButton = button('export', t('progress.export', 'Export'), true);
  const code = h('textarea', {
    class: 'sm-progress-code', id: 'sm-progress-code', 'data-ga-action': 'code', readonly: '', rows: '4', spellcheck: 'false',
  });
  const copyButton = button('copy', t('progress.copy', 'Copy'));
  const exportStatus = live();
  const codeBox = h('div', { class: 'sm-progress-stack' },
    h('label', { for: 'sm-progress-code' }, t('progress.yourCode', 'Your code')), code, copyButton);
  codeBox.hidden = true;

  const paste = h('textarea', {
    class: 'sm-progress-code', id: 'sm-progress-paste', 'data-ga-action': 'paste', rows: '4', spellcheck: 'false',
    autocomplete: 'off', autocapitalize: 'off',
  });
  const importButton = button('import', t('progress.import', 'Import'));
  const importStatus = live();
  const preview = h('div', {
    class: 'sm-progress-preview', tabindex: '-1', role: 'group', 'aria-labelledby': 'sm-progress-confirm',
  });
  preview.hidden = true;
  const result = h('div', { class: 'sm-progress-result', tabindex: '-1' });
  result.hidden = true;

  const root = h('section', { class: 'sm-progress-screen' },
    h('div', { class: 'sm-progress-column' },
      heading,
      h('div', { class: 'sm-progress-totals' }, stationLine, lineLine),
      empty ?? '',
      warning,
      h('div', { class: 'sm-progress-block' },
        h('h2', {}, t('progress.exportTitle', 'Take your progress with you')),
        exportButton, codeBox, exportStatus),
      h('div', { class: 'sm-progress-block' },
        h('h2', {}, t('progress.importTitle', 'Bring progress here')),
        h('label', { for: 'sm-progress-paste' }, t('progress.paste', 'Paste a code')),
        paste, importButton, importStatus, preview, result)));

  // Why progress isn't being saved, or null. issue() reads storage, so it goes before isSaved().
  function blocked() {
    const issue = store.issue();
    if (issue === 'future') return t('progress.future', 'It was saved by a newer version of the game. Reload to update.');
    if (issue === 'corrupt') return t('progress.corrupt', 'The saved data on this device is damaged.');
    if (!store.isSaved()) return t('progress.blocked', "This browser's storage is turned off or full.");
    return null;
  }

  function clearImport() {
    preview.hidden = true;
    preview.replaceChildren();
    result.hidden = true;
    importStatus.textContent = '';
  }

  let warned = null;
  function update() {
    const why = blocked();
    const save = store.read();
    const n = doneCounts(curriculum, save.done);
    if (empty && (save.done.length || save.seen.length)) empty.remove();
    stationLine.textContent = fill(t('progress.stations', '{done} of {total} stations done'),
      { done: n.stations, total: n.stationTotal });
    lineLine.textContent = fill(t('progress.lines', '{done} of {total} lines done'),
      { done: n.lines, total: n.lineTotal });
    if (why !== warned) {
      warned = why;
      warning.replaceChildren(...(why ? [
        h('p', {}, h('strong', {}, t('progress.unsaved', "Progress isn't being saved on this device."))),
        h('p', {}, why),
        h('p', {}, t('progress.noImport', 'Import is off until it can be saved.')),
      ] : []));
    }
    warning.hidden = !why;
    paste.disabled = importButton.disabled = Boolean(why);
    if (why) preview.hidden = true;
    if (!codeBox.hidden) code.value = transfer.encode(save);
  }

  exportButton.addEventListener('click', () => {
    code.value = transfer.encode(store.read());
    codeBox.hidden = false;
    exportStatus.textContent = '';
    copyButton.focus();
  });

  copyButton.addEventListener('click', async () => {
    exportStatus.textContent = '';
    try {
      await navigator.clipboard.writeText(code.value);
      exportStatus.textContent = t('progress.copied', 'Copied');
    } catch {
      code.focus();
      code.select();
      exportStatus.textContent = t('progress.copyByHand', 'The code is selected. Copy it by hand.');
    }
  });

  paste.addEventListener('input', clearImport);

  importButton.addEventListener('click', () => {
    clearImport();
    update();
    if (importButton.disabled) return;
    const read = transfer.decode(paste.value);
    if (!read.ok) {
      importStatus.textContent = t('progress.bad', "This code can't be read. Nothing was changed.");
      return;
    }
    const holds = transfer.summary(read.data);
    const add = button('add', t('progress.add', 'Add'), true);
    const cancel = button('cancel', t('progress.cancel', 'Cancel'));
    preview.replaceChildren(
      h('h3', {}, t('progress.holds', 'This code holds')),
      numbers([
        [t('progress.holdsStations', 'Stations opened'), holds.stations],
        [t('progress.holdsSteps', 'Steps done'), holds.steps],
        [t('progress.holdsBest', 'Best runs'), holds.families],
      ]),
      h('p', { id: 'sm-progress-confirm' },
        t('progress.confirm', 'Add this progress to the progress on this device?')),
      h('div', { class: 'sm-progress-row' }, add, cancel));
    preview.hidden = false;
    preview.focus();

    cancel.addEventListener('click', () => {
      clearImport();
      paste.value = '';
      paste.focus();
    });
    add.addEventListener('click', () => {
      update();
      if (importButton.disabled) return;
      const before = store.read();
      const stored = store.write((save) => transfer.merge(save, read.data));
      const after = store.read();
      clearImport();
      paste.value = '';
      update();
      const fresh = addedCounts(before, after, transfer.summary);
      const any = fresh.stations || fresh.steps || fresh.families;
      result.replaceChildren(
        h('h3', {}, stored
          ? t('progress.added', 'Added')
          : t('progress.addedUnsaved', 'Added for this visit only. It could not be saved.')),
        any ? numbers([
          [t('progress.newStations', 'New stations opened'), fresh.stations],
          [t('progress.newSteps', 'New steps done'), fresh.steps],
          [t('progress.newBest', 'Better best runs'), fresh.families],
        ]) : h('p', {}, t('progress.nothingNew', 'Nothing new. This device already had all of it.')));
      result.hidden = false;
      result.focus();
      onMerged?.(after);
    });
  });

  el.append(root);
  update();
  const stop = store.onChange(update);
  return {
    update,
    destroy() {
      stop();
      root.remove();
    },
  };
}
