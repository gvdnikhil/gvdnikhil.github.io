# gvdnikhil.github.io

My portfolio: a small 3D island you explore by bus. Live at https://gvdnikhil.github.io

Built with React and Three.js. There is no build step, so GitHub Pages serves the files in `main` as they are.

## Files

| Path | What it holds |
| --- | --- |
| `app/content.js` | All facts, links, stops, roads and island colours |
| `app/main.js` | React interface and section panels |
| `app/world.js` | The 3D island: bus, routes, blocks, lighting |
| `app/style.css` | Page colours and layout |
| `app/vendor/` | React 18.3.1, Three.js 0.160.1, htm 3.1.1 |
| `tests/` | Browser tests and the resume PDF generator |
| `archive/` | Earlier versions of the site |

## Working on it

```sh
npm start         # http://localhost:8000
npm install       # once, for the commands below
npm test          # browser tests: desktop, phone, tablet, no WebGL
npm run resume    # rebuild the PDF after editing content.js
```
