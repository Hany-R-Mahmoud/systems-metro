import { mountConductor } from './conductor.js';
import { createStore } from './save.js';
import { nextStation, stages, states } from './seq/station.js';
import { html, svg, lineText, lineColour, lineNumber } from './world/map.js';
import { replay, solve } from '../content/families/lru-evict/solve.js';

const root = document.querySelector('#landing');
const find = selector => root.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const react = mountConductor(find('.conductor'));
const menu = find('.menu');
document.addEventListener('click', event => {
  menu.ariaExpanded = String(menu.contains(event.target) && menu.ariaExpanded !== 'true');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.ariaExpanded === 'true') {
    menu.ariaExpanded = 'false';
    menu.focus();
  }
});
for (const link of root.querySelectorAll('.start')) {
  link.onpointerenter = () => react('wink');
  link.onfocus = () => react('wink');
}

// A cropped interchange, with one playable example from each labelled branch.
const diagram = find('.diagram');
const drawing = find('.diagram svg');
const sign = find('.sign');
const branches = [
  [1, 'M325 365V310Q325 295 310 280L255 225Q240 210 220 210H0', 166, 210, 'Network'],
  [2, 'M415 365V0', 415, 135, 'API'],
  [3, 'M505 365V280Q505 265 520 250L625 145Q640 130 660 130H780', 672, 130, 'Balancer'],
  [4, 'M560 410H603Q620 410 635 395L780 250', 684, 346, 'Cache'],
  [5, 'M560 505H780', 674, 505, 'Database'],
  [7, 'M505 560V590L585 670'], [8, 'M415 560V680'], [9, 'M325 560V590L245 670'],
  [10, 'M270 505H190Q168 505 153 520L0 673'], [12, 'M270 410H0', 125, 410, 'Architecture'],
];
for (const [number, d, stopX, stopY] of branches) {
  const path = svg('path', { d, stroke: `var(--line-${String(number).padStart(2, '0')})`, pathLength: 1 });
  drawing.append(path);
  const length = path.getTotalLength();
  for (let at = 0; at < length - 18; at += 85) {
    const { x, y } = path.getPointAtLength(at);
    if (stopX && Math.hypot(x - stopX, y - stopY) < 46) continue;
    if (x > 744 || y > 625) continue;
    drawing.append(svg('circle', { cx: x, cy: y, r: 10 }));
  }
}
drawing.prepend(svg('rect', { x: 270, y: 365, width: 290, height: 195, rx: 48 }));
const train = svg('g', { class: 'train' },
  svg('rect', { x: -30, y: -14, width: 60, height: 28, rx: 10 }),
  ...[-21, -5, 11].map(x => svg('rect', { x, y: -7, width: 10, height: 14, rx: 2 })));
train.style.offsetPath = `path('${branches[0][1]}')`;
drawing.append(train);

async function stations() {
  const response = await fetch('content/index.json');
  const { curriculum, stations: steps } = await response.json();
  const store = createStore();
  const route = curriculum.lines.flatMap(line => line.stations);
  const review = find('.review');
  function refresh() {
    const save = store.read();
    const next = nextStation(curriculum, steps, save, store.bookmark());
    const status = states(curriculum, steps, save);
    const done = route.filter(s => status[s.id] === 'done');
    const started = done.length || save.seen.length;
    for (const link of root.querySelectorAll('.start')) {
      link.textContent = !started ? 'Start learning' : next ? 'Continue learning' : 'Review map';
      link.href = !started ? '?play#/start' : next ? `?play#/${next.id}` : '?play#/map';
    }
    find('.next-stop').textContent = !started ? '' : next ? `Next: ${next.title}` : 'All stations complete!';
    find('.stats span:nth-child(2) b').textContent = started ? `${done.length}/${route.length}` : route.length;
    find('footer h2').textContent = !started ? 'Ready for your first station?' : next ? `Next: ${next.title}` : 'Network complete!';
    review.replaceChildren();
    if (done.length) {
      const toggle = html('button', { 'aria-expanded': 'false' }, `Review completed stations (${done.length})`);
      const list = html('div', { hidden: '' }, ...done.map(s => html('a', { href: `?play#/${s.id}` }, s.title)));
      toggle.onclick = () => { list.hidden = !list.hidden; toggle.ariaExpanded = String(!list.hidden); };
      review.append(toggle, list);
    }
  }
  refresh();
  store.onChange(refresh);
  window.addEventListener('pageshow', refresh);
  for (const stage of stages) {
    const row = html('article', {}, html('h3', {}, stage.name), html('p', {}, stage.goal));
    for (const n of stage.lines) {
      const line = curriculum.lines[n - 1];
      const badge = html('b', {}, String(n));
      badge.style.background = lineColour(line);
      badge.style.color = lineText(line);
      row.append(html('a', { href: `?play#/${line.id}` }, badge, line.name.replace(/ Line$/, '')));
    }
    find('.stages').append(row);
  }
  for (const s of curriculum.lines.at(-1).stations) {
    const image = html('img', { loading: 'lazy', src: `art/station-${s.id}.webp`, alt: '', width: 72, height: 72 });
    find('.projects div').append(html('a', { href: `?play#/${s.id}` }, image, s.title));
  }
  let pinned = false;
  for (const [number, , x, y, label] of branches) {
    if (!label) continue;
    const line = curriculum.lines[number - 1];
    const station = line.stations[number === 4 ? 4 : 0];
    const stop = html('button', { class: 'stop', 'aria-pressed': String(number === 1) }, html('span', {}, label));
    stop.style.left = `${x / 760 * 100}%`;
    stop.style.top = `${y / 640 * 100}%`;
    stop.style.setProperty('--route', lineColour(line));
    const choose = () => {
      if (stop.ariaPressed === 'true') return;
      find('.stop[aria-pressed=true]').ariaPressed = 'false';
      stop.ariaPressed = 'true';
      sign.href = `?play#/${station.id}`;
      sign.style.setProperty('--route', lineColour(line));
      sign.querySelector('small').textContent = `${line.name} · ${station.id.slice(-2)}`;
      sign.querySelector('strong').textContent = station.title;
      react(number === 4 ? 'surprised' : number === 12 ? 'bashful' : 'sparkle', 450);
    };
    stop.onpointerenter = () => { if (!pinned) choose(); };
    stop.onclick = event => {
      pinned = true;
      choose();
      if (event.detail === 0) sign.focus();
    };
    stop.onfocus = () => { if (!pinned) choose(); };
    diagram.insertBefore(stop, sign);
  }
  const banner = find('.banner');
  const columns = [html('div'), html('div')];
  find('.directory').append(...columns);
  for (const [index, line] of curriculum.lines.entries()) {
    const details = html('details', {});
    const badge = html('b', {}, String(lineNumber(line)));
    details.style.setProperty('--route', lineColour(line));
    badge.style.color = lineText(line);
    const summary = html('summary', {}, badge, line.name, html('small', {}, `${line.stations.length} stops`));
    const links = html('div', {}, html('p', {}, line.about), html('a', { href: `?play#/${line.id}` }, 'Open line ↗'));
    for (const station of line.stations) links.append(html('a', { href: `?play#/${station.id}` }, station.title));
    details.append(summary, links);
    details.ontoggle = () => {
      if (details.open) banner.src = `art/line-banner-${line.id.slice(1)}.webp`;
    };
    columns[index < Math.ceil(curriculum.lines.length / 2) ? 0 : 1].append(details);
  }
}
stations().catch(() => { find('.directory').textContent = 'The line guide couldn’t load. Try opening the full map.'; });

const ride = find('#ride');
const trip = find('.trip ol');
ride.onclick = () => {
  trip.classList.remove('running');
  void trip.offsetWidth;
  trip.classList.add('running');
  ride.textContent = reduced.matches ? 'Route complete' : 'Run again';
};
const observer = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    observer.disconnect();
    if (!reduced.matches) ride.click();
  }
});
observer.observe(trip);

// Cache Line 05, lru-02. This preview never writes to game progress.
const example = { capacity: 2, accesses: [...root.querySelectorAll('.sequence span')].map(el => el.textContent) };
const frames = replay(example);
const track = find('.replay');
let timer;
for (const button of root.querySelectorAll('.choices button')) {
  button.onclick = () => {
    const right = button.value === solve(example).evicted[0];
    find('.feedback img').src = `art/conductor-${right ? 'cheer' : 'oops'}.webp`;
    find('output').textContent = right ? 'Right! A was just used again. B leaves, so A and C stay.' : 'A was just used again. Which key has waited longer?';
    track.hidden = false;
    clearTimeout(timer);
    track.querySelector('span').textContent = '';
    track.querySelector('button').textContent = right ? 'Replay' : 'Show solution';
    find('.after-practice').hidden = !right;
    for (const key of root.querySelectorAll('.sequence span')) key.classList.remove('current');
    if (right) track.querySelector('button').click();
  };
}
track.querySelector('button').onclick = () => {
  clearTimeout(timer);
  track.querySelector('button').textContent = 'Replay';
  let index = 0;
  const step = () => {
    const frame = frames[index++];
    root.querySelectorAll('.sequence span').forEach((el, i) => el.classList.toggle('current', frame.at === i));
    track.querySelector('span').textContent = `${frame.note}. Cache: ${frame.holds.join(', ')}`;
    if (index < frames.length) timer = setTimeout(step, 850);
  };
  step();
};

const captions = {
  sign: 'Read the rules for storing links and serving redirects.',
  build: 'Adjust the parts of the system to meet the targets within budget.',
  result: 'Run the board to see which targets you met and why.',
};
const steps = root.querySelectorAll('.steps button');
const shot = find('.shot');
const shotImage = shot.querySelector('img');
const shotStatus = find('.shot-status');
const shotRetry = find('.shot-retry');
function previewAvailable(available) {
  shot.hidden = !available;
  shotStatus.hidden = available;
  shotRetry.hidden = available;
  if (!available) shotStatus.textContent = 'Preview unavailable. Open it online to save it; once the game download is complete, the station itself is playable offline.';
}
shotImage.addEventListener('load', () => previewAvailable(true));
shotImage.addEventListener('error', () => previewAvailable(false));
if (shotImage.complete && !shotImage.naturalWidth) previewAvailable(false);
function openPreview(step, retry = false) {
  const url = `previews/${step.value}.webp`;
  shot.hidden = true;
  shotStatus.hidden = false;
  shotRetry.hidden = true;
  shotStatus.textContent = 'Loading preview…';
  shot.href = url;
  shotImage.alt = `Enlarge the ${step.textContent} screen`;
  shotImage.loading = 'eager';
  // A different selection or a returning connection retries a missing preview.
  // The worker's later cache keys ignore the query string.
  shotImage.src = retry ? `${url}?retry=${Date.now()}` : url;
}
for (const step of steps) step.onclick = () => {
  if (step.ariaPressed === 'true' && shotStatus.hidden) return;
  for (const other of steps) other.ariaPressed = String(step === other);
  openPreview(step, !shotStatus.hidden);
  find('.inside [aria-live]').textContent = captions[step.value];
};
function retryPreview() {
  const active = [...steps].find(step => step.ariaPressed === 'true');
  if (active) openPreview(active, true);
}
shotRetry.addEventListener('click', retryPreview);
window.addEventListener('online', () => {
  if (!shotRetry.hidden) retryPreview();
});
