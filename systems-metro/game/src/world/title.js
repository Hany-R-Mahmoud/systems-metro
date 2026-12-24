import { make, button, heading } from '../card/card.js';

// progress: { done, total } in stations; the count shows once something is done.
export function mountTitle(el, { t, title, frame, progress, onStart, onCredits, onProgress }) {
  const root = make('section', 'sm-title');
  const picture = make('div', 'sm-title-frame');
  if (frame) picture.append(frame);
  root.append(
    picture,
    heading('h1', 'sm-title-name', title),
    make('p', 'sm-title-about', t('title.about', 'A metro map of how software systems work. Read a station, then try it on a board.')),
    button('sm-title-btn sm-title-start', 'open:map', t('title.start', 'Start'), onStart),
  );
  if (progress?.done) {
    root.append(make('p', 'sm-title-count', t('title.count', '{done} of {total} stations done')
      .replace('{done}', progress.done).replace('{total}', progress.total)));
  }
  const quiet = make('div', 'sm-title-quiet');
  quiet.append(
    button('sm-title-btn', 'open:progress', t('title.progress', 'Progress'), onProgress),
    button('sm-title-btn', 'open:credits', t('credits.title', 'Credits'), onCredits),
  );
  root.append(quiet);
  el.append(root);
  return { destroy: () => root.remove() };
}
