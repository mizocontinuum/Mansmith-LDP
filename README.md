# Mansmith Executive 3D Showcase

Interactive frontend web showcase for Mansmith and Fielders, Inc. built with pure HTML5 templates, pure CSS, modular Vanilla JavaScript, Three.js WebGL 3D stages, and Vite.

## Structure

- `index.html` — Root HTML document mounting `#mansmith-root`
- `src/main.js` — Application bootstrap loading HTML templates and pure CSS
- `src/styles/mansmith.css` — Pure standard CSS stylesheet
- `src/app/core/ui_runtime.js` — Lightweight Vanilla JS reactive UI runtime
- `src/app/components/` — Modular HTML templates and Vanilla JS components
- `src/app/data/mansmith_catalog.js` — Programs, conferences, awards, books, training divisions, and partners catalog
- `src/app/services/` — Client-side reactive store (`localStorage`), Google Drive integration, and motion utilities
- `src/app/stage3d/` — Three.js 3D books showcase and courses prism stages

## Scripts

- `npm run dev` — Start Vite frontend development server on port 3000
- `npm run build` — Build static frontend bundle to `dist/`
- `npm run preview` — Preview production build on port 3000
- `npm run lint` — Type-check with TypeScript
