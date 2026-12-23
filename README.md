# gvdnikhil.github.io

My portfolio: a small 3D island you explore by bus. Live at https://gvdnikhil.github.io

## Stack

React 18, htm, Three.js (WebGL), Web Audio API, plain CSS, Playwright, GitHub Actions and GitHub Pages.

## How it loads

1. `index.html` holds all the content as plain HTML. That is the **Lite** page, and it works without JavaScript.
2. A short inline script picks the theme and mode. Low-memory devices, slow connections and data saver stay on Lite.
3. Otherwise `app/boot.js` downloads React, Three.js and the island behind a loading screen with real progress.
4. If a download fails or WebGL is missing, the visitor gets Lite.

Add `?lite` or `?full` to the address to force a mode.

## Files

| Path | What it holds |
| --- | --- |
| `app/content.js` | All facts, projects, links, stops, roads and island colours |
| `app/views.js` | Sections, Work view and demos, shared by both modes |
| `app/main.js` | The interface around the 3D island |
| `app/world.js` | The island: bus, driving views, routes, blocks, lighting |
| `app/sound.js` | Generated sounds |
| `app/boot.js` | Loading, themes and modes |
| `tests/` | Browser tests, and scripts that write `index.html` and the resume PDF |
| `archive/` | Earlier versions of the site |

## Working on it

```sh
npm start         # http://localhost:8000
npm install       # once, for the commands below
npm run build     # after editing content.js or views.js: updates the Lite page
npm run resume    # after editing content.js: updates the PDF
npm test          # browser tests
```
