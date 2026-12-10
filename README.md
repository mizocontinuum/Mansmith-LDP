# Mansmith Executive 3D Showcase

Interactive web showcase for Mansmith and Fielders, Inc. built with `@odoo/owl`, Three.js WebGL stages, modular SCSS, Vite, and Express.

## Structure

- `server.ts` — Express server serving `/mansmith/api/catalog`, `/mansmith/api/inquiry`, `/mansmith/api/reservation`, static assets, and Vite middlewares in development
- `src/main.ts` — OWL application bootstrap and template loader
- `src/owl_app/components/` — Modular OWL components and XML templates
- `src/owl_app/data/mansmith_catalog.js` — Programs, conferences, awards, books, training divisions, and partners catalog
- `src/owl_app/services/` — Reactive store, Google Drive integration, and motion utilities
- `src/owl_app/stage3d/` — Three.js 3D books showcase and courses prism stages
- `src/owl_app/scss/` — Modular SCSS stylesheets

## Scripts

- `npm run dev` — Start development server on port 3000
- `npm run build` — Build frontend bundle with Vite
- `npm run start` — Serve production build via `server.ts`
- `npm run lint` — Type-check with TypeScript
