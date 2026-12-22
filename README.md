# Tailgate Garden · 车尾花园

**English** · [简体中文](README.zh-CN.md)　 /　 By **[N1n3VASthR33H](https://github.com/vvvvvvvvvashhh)**

**Get the last seed to the water tower before sunset.** The pickup drives itself. You defend the tailgate with three potted plants. Shoot a wheel off a shopping cart and watch it sweep a whole row of pursuers off the road.

**[Play offline](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Play.zip)　·　[Trailer](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Cinema.zip)　·　[3D assets](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Assets.zip)　·　[Soundtrack](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Music.zip)　·　[Source ZIP](https://github.com/vvvvvvvvvashhh/tailgate-garden/archive/refs/heads/main.zip)**

[![The Last Drop — cinematic poster](trailer/Tailgate_Garden_Poster.jpg)](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/tag/v1.0.0)

## First drive

Tailgate Garden is a first-person rail shooter built with Three.js. Extract the **Play** ZIP and open **开始游戏.html** in desktop Chrome or Edge. It runs offline. The interface is in Simplified Chinese. For your first run, pick **闪电巡游**. Each of the six districts gives you a 35-second chase followed by a boss. **环镇长途** takes you through 18 stages with about an hour of combat.

The left plant collects dew, the middle one fires where you aim, and the right one automatically intercepts attacks. Swap plants at supply stops. Against a boss, break the two yellow rings before targeting the red one.

| Input | Action |
| --- | --- |
| Mouse + hold left button | Aim and fire |
| Right button or Space | Repel enemies and clear incoming shots |
| Q | Repair the truck |
| Esc or P · F · M | Pause · Full screen · Mute |

Saves depend on the browser and file location. If the game stutters, switch to **流畅**. You can also turn down the truck’s camera shake.

| Sunny Porches · Gameplay | Moonlit Water Tower · Gameplay |
| --- | --- |
| ![Sunny street](screenshots/1A.jpg) | ![Water tower at night](screenshots/6B.jpg) |

## Downloads

| Package | Contents | Size |
| --- | --- | ---: |
| [Play](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Play.zip) | Offline game, radio, 66-entry field guide and a 40-second gameplay video | 64.94 MB |
| [Assets](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Assets.zip) | 192 Tripo source GLBs, 10 environment maps, catalog and offline viewer | 135.66 MB |
| [Cinema](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Cinema.zip) | The Last Drop in 1080p60, a lighter 30 fps version, a 30-second boss cut, stills and a player | 390.01 MB |
| [Music](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/Tailgate-Garden-Music.zip) | Eight game tracks, standalone film score and final stereo mix | 55.22 MB |

[Release notes](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/tag/v1.0.0) · [SHA-256](https://github.com/vvvvvvvvvashhh/tailgate-garden/releases/download/v1.0.0/SHA256SUMS.txt)　The trailer uses separate staging, lighting and offline sampling. The screenshots above and the gameplay video in Play show the real-time game.

## Build from source

Use Node.js 20 or newer. From the root of the [source archive](https://github.com/vvvvvvvvvashhh/tailgate-garden/archive/refs/heads/main.zip), run the following commands. In Windows PowerShell you can use `npm.cmd`.

```sh
cd game
npm ci
npm run build
```

Open **开始游戏.html** for the game or **兜风电台.html** for the radio. Both appear in the repository root. Installation needs npm registry access. All game assets ship with the source, so building and playing require no Tripo credentials or separate asset download.

### Explore the models

Run `npm run viewer` and open **预览模型.html**. Choose the **game** folder to browse the library. Check **带动画** to see the 29 animated GLBs. You can also drop a single GLB onto the viewer. The prebuilt v1.0.0 Assets ZIP calls its model folder **工程**.

The [asset index](资产索引.csv) lists file IDs, paths, animation counts and SHA-256 hashes. Some characters have several variants. Keep the game and film directories separate to preserve same-name models.

| Directory | Contents | Size |
| --- | --- | ---: |
| [game/models](game/models) · [Provenance](game/Tripo素材清单.json) | 152 base models and 25 rigged variants | 69.50 MB |
| [game/cinema/cast](game/cinema/cast) · [Provenance](game/cinema/cast/来源.json) | 7 new models and 8 high-resolution re-exports | 59.96 MB |
| [game/surfaces](game/surfaces) | 2 HDRs and 8 surface maps | 11.07 MB |
| [game/compact](game/compact) | 108 derived GLBs and 8 WebPs | 20.19 MB |

The game detects edits to source assets and falls back to the originals. To refresh the compact files, install FFmpeg with WebP support and run `npm run optimize`. Some GLBs require a viewer that supports Meshopt.

### Where to make changes

| Area | Files |
| --- | --- |
| Pursuers and bosses | [roster.js](game/roster.js) · [plan.js](game/plan.js) · [combat.js](game/combat.js) · [attacks.js](game/attacks.js) |
| Plants and truck bed | [catalog.js](game/catalog.js) · [assets.js](game/assets.js) · [bed.js](game/bed.js) · [cockpit.js](game/cockpit.js) |
| Lighting, effects and sound | [lighting.js](game/lighting.js) · [reflections.js](game/reflections.js) · [fx.js](game/fx.js) · [score.js](game/score.js) · [foley.js](game/foley.js) |
| Design and artwork | [Architecture](game/游戏结构.md) · [Design notes](design/01_设计准则.md) · [Concept art](concept-art) · [Screenshots](screenshots) |
| The Last Drop | [Film guide](game/cinema/README.md) · [Shot list](game/cinema/镜头表.md) · [expression.js](game/cinema/expression.js) · [timeline.js](game/cinema/timeline.js) |

### Tests and production tools

Run these in `game/`. Browser tests default to Chrome on Windows. On other systems, set `CHROME_PATH` to your Chrome or Chromium executable.

| Command | Result |
| --- | --- |
| `npm run assets` | Refresh the asset index and checksums |
| `npm test` | Build and check startup, shooting, pause and resume |
| `npm run test:tour` | Simulate a campaign and checkpoint recovery |
| `npm run test:audio` | Check the synthesizer and effects |
| `npm run test:radio` | Check the radio after a build |
| `npm run trailer:still` | Render a frame of the homecoming scene |
| `node album.mjs` | Export MP3 tracks to `game/ost/` with FFmpeg |

## License and credit

Original code is available under the [MIT License](LICENSE). You may use, modify and share project artwork, animation, models and audio **non-commercially within Tailgate Garden and its derivatives, with attribution**. See the [asset license](ASSETS-LICENSE.md) and [third-party notices](THIRD_PARTY.md). Poly Haven environment assets retain their CC0 terms.

> Assets from [Tailgate Garden](https://github.com/vvvvvvvvvashhh/tailgate-garden) by N1n3VASthR33H. 3D models made with Tripo.
