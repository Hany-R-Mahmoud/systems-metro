# Systems Metro

**[Play the game on Vercel](https://systems-metro.vercel.app/)** · **[Watch the launch video](https://youtu.be/VQn3RGep3M8)** · **[MIT License](systems-metro/game/licences/engine-MIT.txt)**

[![Systems Metro title beside the metro conductor in front of a metro map](systems-metro/game/share.jpg)](https://systems-metro.vercel.app/)

Systems Metro is a free, open-source browser game for learning system design, station by station.

Instead of adapting a single book or course, the curriculum brings together diverse online research and primary system design references across **13 color-coded lines**, **120 stations**, and **6 learning stages**. You can start from Line 1 or jump to any line at any time.

## What is in the game

| | |
| --- | --- |
| Lines | 13 color-coded lines |
| Stations | 120 |
| Learning stages | 6 (Foundations → Final projects) |
| Play modes | 3 (Journey, Workshop, Under Load) |
| Final build projects | 8 (URL shortener, rate limiter, news feed, chat, notification service, file storage, search autocomplete, video delivery) |
| Offline support | Installable PWA (plays offline after the game download completes) |
| Price | Free, no account, no ads |

### Six learning stages

| Stage | Lines | Goal |
| --- | --- | --- |
| Foundations | 01 Network · 02 API | Trace a request and learn how programs talk. |
| Serving requests | 03 Balancer · 04 Cache · 05 Database | Share traffic, reuse answers and store data. |
| Distributed systems | 06 Scale · 07 Message · 08 Coordination | Split work across machines and keep them in sync. |
| Production readiness | 09 Reliability · 10 Observability · 11 Security | Recover from failure, monitor services and control access. |
| System architecture | 12 Architecture | Choose service boundaries and how parts communicate. |
| Final projects | 13 Grand Interchange | Build eight systems under real design constraints. |

### Three ways to play

- **Journey (25 stations):** Trace how requests, messages and events travel through a system.
- **Workshop (75 stations):** Sort, connect, configure and fix parts of a system.
- **Under Load (20 stations):** Build a working system that meets traffic, performance and budget targets.

<table>
  <tr>
    <td><img src="systems-metro/game/previews/sign.webp" alt="URL shortener station briefing card showing the diagram and key points"></td>
    <td><img src="systems-metro/game/previews/build.webp" alt="Under Load interactive builder checking capacity, latency, and cost"></td>
    <td><img src="systems-metro/game/previews/result.webp" alt="Passing Under Load ruling screen with the metro conductor"></td>
  </tr>
  <tr>
    <td align="center">Station card: diagram and key rules</td>
    <td align="center">Under Load: adjust parts to meet targets</td>
    <td align="center">Ruling: why the design holds</td>
  </tr>
</table>

## Play locally

1. Clone this repository and open its root directory.
2. Start a local server with Python 3.

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1 --directory systems-metro/game
   ```

3. Open [the game](http://127.0.0.1:8000/) and choose **Start learning**.

The browser version uses static HTML, CSS, and JavaScript. It runs without an install step, account, or API key. Progress is saved in your browser on the current device, and you can export or import progress from the **Progress** screen.

## Install it on your phone

Systems Metro is an installable Progressive Web App (PWA) with the metro conductor mascot as its app icon. Open the game online (Start learning or any station), and keep it open until the offline download completes. Check **How to play** for the offline-ready status. The complete station and challenge content is then available offline; some station pictures and landing screenshots are saved only when opened online. If a preview is unavailable offline, open the station itself or revisit the preview online. If the download does not complete, reload the game while connected.

- **Android (Chrome):** Open the site, tap **Install**, or use the menu → **Install app**.
- **iPhone and iPad (Safari):** Tap **Share** → **Add to Home Screen**.
- **Desktop (Chrome or Edge):** Click the install icon in the address bar.

## Project layout

| Path | Purpose |
| --- | --- |
| `systems-metro/game/index.html` | Landing page and game entry |
| `systems-metro/game/src/` | Game engine, metro map, conductor, landing page, and challenge UI |
| `systems-metro/game/content/` | Built curriculum index, station cards, and challenge families |
| `systems-metro/game/art/`, `mascots/`, `previews/` | Station artwork, conductor sprite sheets, and UI previews |
| `systems-metro/game/icons/` | PWA app icons, maskable icon, favicon, and Apple touch icon |
| `systems-metro/game/sw.js` | Generated service worker for offline play |
| `content/` | Source station definitions, warmup links, and challenge engines |
| `oracle/` | Python reference answer checkers |
| `systems-metro/tools/` | Content, icon, and service-worker build scripts |
| `tests/` | Unit tests for content, picking, station flow, and service worker |

To run the focused unit tests and content check:

```sh
node systems-metro/tools/build-content.mjs --check
node --test tests/a/*.test.mjs tests/d/retry.test.mjs
```

## What the project builds on

- **Series.** Systems Metro is the third game in a series of interactive learning games, after [Agent-AI](https://github.com/Hany-R-Mahmoud/agent-ai) (from Bojie Li’s *AI Agent* book) and [AI Engineering Quest](https://github.com/Hany-R-Mahmoud/ai-engineering-quest) (from Rohit Ghumare’s *AI Engineering from Scratch*).
- **Curriculum.** Synthesized from diverse online system design research, engineering docs, and primary references linked inside each station’s **Sources** dialog.
- **Development harness.** Game-Anything supported local development, verification checks, and playtesting.

## Tools used to build it

- **AI-assisted development.** Built and reviewed with coding agents coordinated in T3 Code.
- **Game and content.** Plain HTML, CSS, and JavaScript (ES modules), with Node.js and Python scripts for content builds, answer checking, and icon/service-worker generation.
- **Launch video.** Produced with HyperFrames using the project’s own design tokens, map rails, mascot, and live UI previews.
- **Hosting.** GitHub hosts the source code, and Vercel serves the static `systems-metro/game/` folder from `main`.

## License

The game engine code is open source under the [MIT License](systems-metro/game/licences/engine-MIT.txt). Bundled Game-Anything runtime notices are in [`systems-metro/game/licences/game-anything-MIT.txt`](systems-metro/game/licences/game-anything-MIT.txt).
