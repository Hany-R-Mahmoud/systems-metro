const asked = new Set();

// Tells the worker once that a line was opened, so it can save that line's pictures.
export function saveLine(id) {
  if (asked.has(id)) return;
  asked.add(id);
  // Never resolves without a registration (?hook=1, no support): then nothing is saved.
  globalThis.navigator?.serviceWorker?.ready.then((r) => r.active?.postMessage({ type: 'line', id }));
}

// Registers sw.js and shows the update bar. A new version only waits; nothing changes until the player taps.
// Never reads or writes the save.

// `mount` must be an element the screens don't re-render. `onOffline` runs once, when the first install is ready.
export function registerUpdates({ t, mount = document.body, onOffline } = {}) {
  const sw = globalThis.navigator?.serviceWorker;
  // ?hook=1 is a test run: it must not leave a cache that serves old files to the next one.
  if (!sw || new URLSearchParams(location.search).has('hook')) return;

  let installed = !!sw.controller; // false only until the very first worker is in place
  let reloading = false;
  let bar = null;

  sw.addEventListener('controllerchange', () => {
    if (!installed) {
      installed = true;
      onOffline?.();
    } else if (!reloading) { // fires in every tab once the tapped version takes over
      reloading = true;
      location.reload();
    }
  });

  const offer = (registration) => {
    if (bar || !installed || !registration.waiting) return;
    bar = document.createElement('div');
    bar.className = 'upd';
    bar.setAttribute('role', 'status');
    const line = document.createElement('span');
    line.textContent = t('update.line', 'A new version is ready.');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.gaAction = 'update';
    button.textContent = t('update.ready', 'Update');
    button.addEventListener('click', () => {
      button.disabled = true;
      registration.waiting?.postMessage({ type: 'skip' });
    });
    mount.append(bar);
    bar.append(line, button);
  };

  sw.register('./sw.js').then((registration) => {
    if (registration.active) installed = true; // a hard reload has a worker but no controller
    const watch = (worker) => worker?.addEventListener('statechange', () => offer(registration));
    offer(registration);
    watch(registration.installing);
    registration.addEventListener('updatefound', () => watch(registration.installing));
  }).catch(() => {}); // the game plays online without the worker
}
