# Panem Reimagined

This is a modified version of the original React project, adapted for the 30DayMapChallenge Uzbekistan community repository. It keeps the approved Day 08 visual design and interaction while packaging the browser-ready files locally, so the project can be viewed with VS Code Live Server without installing Node.js dependencies.

Original live demo: https://30-day-map-challenge2026.vercel.app/day/08

## Run locally

1. Open the root of the `30DayMapChallengeUzbekistan` repository in VS Code.
2. In the Explorer, open `2026/Day 08 Utopia/panem-reimagined/index.html`.
3. Choose **Open with Live Server**.

When Live Server uses its default port, the page is available at:

`http://127.0.0.1:5500/2026/Day%2008%20Utopia/panem-reimagined/`

The committed `build/` directory already contains React, Three.js, the application code, and styles required by the browser. It loads the 14 local WebP files directly from `assets/`. No `npm install`, `node_modules`, or build command is needed to view the project.

## Structure

- `index.html` is the Live Server entry point and loads the prebuilt browser files with relative URLs.
- `main.tsx` mounts the standalone React application.
- `ui/Day08Page.tsx` owns the page state, loader transition, information panel, and map chrome.
- `ui/Day08LoadingScreen.tsx`, `Day08LoaderFire.tsx`, `Day08FireGlow.tsx`, `day08FireShaders.ts`, and `day08LoaderConfig.ts` contain the loader and flame rendering.
- `ui/Day08DistrictScene.tsx` owns the Three.js scene, camera controls, hover and district selection behavior.
- `ui/day08DistrictGeometry.ts`, `day08DistrictModel.ts`, and `day08DistrictTextures.ts` keep geometry processing, mesh creation, and the 14 approved texture assignments separate.
- `ui/Day08LoadingScreen.module.css`, `Day08DistrictScene.module.css`, and `Day08Page.module.css` contain loader, map, and page interface styles.
- `styles/palette.css` preserves the project color variables; `styles/global.css` contains only the standalone reset and document defaults.
- `data/uzbekistan-adm1.geojson` contains the administrative geometry used to construct the map.
- `assets/` contains the 13 district linocuts and the Capitol linocut.
- `build/` contains the browser-ready JavaScript and CSS used by `index.html`.
