// Every link label of every station card is drawn whole and lies on nothing; where two nodes have several links,
// each label is at its own arrow and their heads stay apart. Plays the real shell in Chromium.
//   node tests/b/labels.check.mjs            all cards at both sizes
//   ONLY=L13-S01,L01-S02 node tests/b/labels.check.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { startServer } from './server.mjs';
import { SIZES } from './mount.mjs';
import { normalise } from '../../systems-metro/game/src/board/layout.js';

const root = new URL('../../systems-metro/game/content/lines/', import.meta.url);
const only = process.env.ONLY?.split(',');
const cards = readdirSync(root).sort().flatMap((line) => readdirSync(new URL(`${line}/`, root)).sort()
  .map((file) => JSON.parse(readFileSync(new URL(`${line}/${file}`, root), 'utf8'))))
  .filter((s) => s.card?.diagram && (!only || only.includes(s.id)))
  .map((s) => ({ id: s.id, labels: normalise(s.card.diagram).links.flatMap((l, i) => (l.label ? [{ i, from: l.from, to: l.to, text: String(l.label) }] : [])) }));

// Runs in the page: what is wrong with the labels of the card on screen.
function read(wanted) {
  const panel = document.querySelector('.sm-card-diagram');
  const board = panel.querySelector('.sm-board');
  const size = `${board.clientWidth}x${board.clientHeight}`;
  if (panel.hidden) return { size, hidden: true, faults: {} };
  const faults = { head: [], missing: [], over: [], cut: [], astray: [], touch: [] };
  const frame = board.getBoundingClientRect();
  const clip = panel.getBoundingClientRect();
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return { x0: r.left - frame.left, y0: r.top - frame.top, x1: r.right - frame.left, y1: r.bottom - frame.top };
  };
  const meet = (a, b, by = 0.5) => a.x0 < b.x1 - by && a.x1 > b.x0 + by && a.y0 < b.y1 - by && a.y1 > b.y0 + by;
  const points = (d) => d.split('M').filter(Boolean).map((part) => part.split('L').map((p) => p.trim().split(' ').map(Number)));
  // each arrow head is three points; 1.5 px is half its stroke
  const heads = [...board.querySelectorAll('.sm-board-head')].flatMap((p, of) => points(p.getAttribute('d')).map((tri) => ({
    of, x0: Math.min(...tri.map((p) => p[0])) - 1.5, y0: Math.min(...tri.map((p) => p[1])) - 1.5,
    x1: Math.max(...tri.map((p) => p[0])) + 1.5, y1: Math.max(...tri.map((p) => p[1])) + 1.5,
  })));
  const links = [...board.querySelectorAll('.sm-board-link')].map((p) => {
    const line = points(p.getAttribute('d'))[0];
    return line.slice(1).flatMap((b, i) => {
      const a = line[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      return Array.from({ length: n + 1 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
    });
  });
  const ids = [...board.querySelectorAll('.sm-board-node')].map((n) => n.dataset.id);
  const boxes = [...board.querySelectorAll('.sm-board-node, .sm-board-count:not([hidden]), .sm-board-badge:not([hidden]), .sm-board-zone-name')].map(rect);
  const names = [...board.querySelectorAll('.sm-board-link-name')];
  const rects = names.map(rect);
  const free = names.map((el, i) => ({ text: el.textContent.replace('\n', ' '), i }));
  // the diagram's links, in the order of the drawn paths
  const all = wanted.links;
  const pair = (l) => [l.from, l.to].sort().join();
  const twins = (a, b) => a !== b && pair(all[a]) === pair(all[b]);
  if (heads.some((a) => heads.some((b) => twins(a.of, b.of) && meet(a, b)))) faults.touch.push('a pair');
  wanted.labels.forEach((label) => {
    const own = label.i;
    const far = (i, line = own) => Math.min(...links[line].map(([x, y]) => Math.hypot(x - (rects[i].x0 + rects[i].x1) / 2, y - (rects[i].y0 + rects[i].y1) / 2)));
    const mine = free.filter((f) => f.text === label.text).sort((a, b) => far(a.i) - far(b.i))[0];
    const name = `"${label.text}" (${label.from}>${label.to})`;
    if (!mine) { faults.missing.push(name); return; }
    free.splice(free.indexOf(mine), 1);
    const r = rects[mine.i];
    const el = names[mine.i];
    if (heads.some((h) => meet(r, h))) faults.head.push(name);
    // the label of one of several links: on or right beside its own arrow, and nearer it than any other
    const reaches = links[own].some(([x, y]) => Math.hypot(Math.max(0, r.x0 - x, x - r.x1), Math.max(0, r.y0 - y, y - r.y1)) <= 5); // 3 px beside, and the drawn box is 2 px narrower than the planned one
    if (all.some((_, i) => twins(i, own)) && (!reaches || all.some((_, i) => i !== own && far(mine.i, i) < far(mine.i) + 4))) faults.astray.push(name);
    const inner = { x0: r.x0 + 1, y0: r.y0 + 1, x1: r.x1 - 1, y1: r.y1 - 1 };
    if (boxes.some((b) => meet(r, b)) || rects.some((b, j) => j !== mine.i && meet(r, b))
      || links.some((dots, i) => pair(all[i]) !== pair(label) && dots.some(([x, y]) => x > inner.x0 && x < inner.x1 && y > inner.y0 && y < inner.y1))) faults.over.push(name);
    const shown = { x0: clip.left - frame.left, y0: clip.top - frame.top, x1: clip.right - frame.left, y1: clip.bottom - frame.top };
    if (r.x0 < -0.5 || r.y0 < -0.5 || r.x1 > frame.width + 0.5 || r.y1 > frame.height + 0.5
      || r.x0 < shown.x0 || r.y0 < shown.y0 || r.x1 > shown.x1 || r.y1 > shown.y1 || el.scrollWidth > el.clientWidth + 1) faults.cut.push(name);
  });
  return { size, ids, faults };
}

export async function count(size) {
  const server = await startServer();
  const browser = await chromium.launch();
  const out = [];
  try {
    const todo = [...cards];
    const work = async () => {
      const context = await browser.newContext({ viewport: SIZES[size], reducedMotion: 'reduce', serviceWorkers: 'block' });
      const page = await context.newPage();
      for (let card; (card = todo.shift());) {
        await page.goto(`${server.url}/systems-metro/game/index.html?hook=1&seed=1&c=${card.id}#/${card.id}`);
        await page.locator('.sm-card-diagram .sm-board-node').first().waitFor({ state: 'attached', timeout: 15000 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(250);
        const station = JSON.parse(readFileSync(new URL(`${card.id.slice(0, 3)}/${card.id}.json`, root), 'utf8'));
        const links = normalise(station.card.diagram).links.map(({ from, to }) => ({ from, to }));
        out.push({ id: card.id, ...await page.evaluate(read, { labels: card.labels, links }) });
      }
      await context.close();
    };
    await Promise.all([work(), work(), work()]);
  } finally {
    await browser.close();
    await server.close();
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

const KINDS = { head: 'on an arrow head', missing: 'not drawn', over: 'over a box, label or link', cut: 'cut', astray: 'not at its own arrow', touch: 'arrow heads touch' };

for (const size of Object.keys(SIZES)) {
  test(`card labels, ${size}`, { timeout: 600000 }, async () => {
    const results = await count(size);
    const totals = Object.fromEntries(Object.keys(KINDS).map((k) => [k, results.filter((r) => r.faults[k]?.length).length]));
    for (const r of results) {
      const lines = Object.entries(KINDS).filter(([k]) => r.faults[k]?.length).map(([k, what]) => `${what}: ${r.faults[k].join(', ')}`);
      if (lines.length) console.log(`${size} ${r.id} ${r.size} ${lines.join('; ')}`);
    }
    const hidden = results.filter((r) => r.hidden).map((r) => r.id);
    console.log(`${size}: ${results.length} cards, cards with a fault ${JSON.stringify(totals)}, diagram not shown ${hidden.length} ${hidden.join(' ')}`);
    assert.deepEqual(totals, { head: 0, missing: 0, over: 0, cut: 0, astray: 0, touch: 0 });
  });
}
