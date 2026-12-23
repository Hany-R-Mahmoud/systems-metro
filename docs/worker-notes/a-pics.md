# a-pics notes

Status: items 1 to 6 done, with the gaps below. Uncommitted on `a/core`.
`lead/a-shell` ed07e1e was merged into `a/core` first, as a fast-forward with no conflicts. No sample content was used.

## Done
- Order after Run: judge, `handle.replay(family.replay?.(c, answer))`, stop when `ended` is false, `reveal(expected, result)`, ruling.
- Card `mountBoard` keeps `interactive: []`: with `false` the board still sizes itself and does not fill the panel.
- `ui/frame.js`: `loadPictures()` runs before the first screen; `picture(name, { fallback })` returns an `<img>` or null. It is a plain return, not a promise. A listed picture that fails to load is hidden.
- Places: station (card, line list), line banner, line-end, cheer and oops, how-to (wave and howto-1..3), think (Credits "Loading the sources", the only loading notice), empty (Progress with nothing seen or done), play-workshop and play-journey by `station.play` with the line's picture as fallback, network-complete.
- How to play: `ui/howto.js`, `#/howto`, in the Menu. Shown after the title's Start on an untouched save.
- Network card: `#/done`. Leaving the last line-complete card by its button or Map leads to it. Back does not.

## Checked
- `node --check` on the changed JavaScript files; `node --test` on `tests/a` except `sw*`: 50 pass.
- L04-S05 from the title on committed content, phone: wrong, Retry, right, Next, browser Back, Back to title.
- With and without temporary picture copies, phone and desktop: how-to, line, card, ruling. With copies: build card, line-end and network (set through `__GA__.restore`), empty Progress (phone). Menu and build board on desktop. Reduced motion: `--t-move` 0, no running animation on Start or after Run.
- Temporary copies removed and `art/index.json` restored; `content/`, `sw.js`, `art/` are clean.

## Open
1. Replay order not run in a browser: no template has `replay` and no family exports it.
2. `conductor-point` has no place (the brief names only the wave). `conductor-rest` and `offline` are left to a-offline.
3. Lead B: the `mark` template's buttons carry no `data-ga-action`, so `__GA__` cannot play a mark station (plan-a section 4).
4. Journeys: the title's Start now leads to How to play on a fresh save; its button is `next`.
5. At 390x844 a build card pages its points (More); the rush-hour picture is smaller there when the station has its own picture.
