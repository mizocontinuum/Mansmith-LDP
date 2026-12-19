# Mansmith and Fielders, Inc. (`mansmith_v2`)

Installable **Odoo 19 Community (branch `19.0`) Website** module for Mansmith and Fielders, Inc. — featuring 9 editable `website.page` routes, 5 drag-and-drop Website Builder snippets, live Three.js 3D stages (auto-paused in Edit mode), and a CSRF-protected `mansmith.inquiry` backend model with chatter tracking.

## Editable Odoo 19 Pages
- `/` — Home (Hero, Featured Events carousel, Testimonials, Conferences, Awards, Courses Offered + live 3D Gold Prism, Practice Tracks, Training Group, Books & Publications, Partners, Inquiry Desk)
- `/about-us` — About Us
- `/who-we-are` — Who We Are (35-Slide Deck + PDF download)
- `/conferences` — Conferences (8 flagship summits)
- `/awards` — Awards (5 national awards)
- `/public-schedule` — Public Schedule (2026 seminars with live search & result counter)
- `/in-house` — In-House Seminars
- `/books` — Books (live interactive 3D Book Stage + 7-title catalog)
- `/privacy-policy` — Privacy Policy

Legacy URLs (`/mansmith`, `/mansmith/3d`, `/3d`) redirect (`301`) to `/`.

## Module Highlights
- **Assets**: CSS bundled cleanly in `web.assets_frontend` (`mansmith.css`, `mansmith_odoo_compat.css`); native Odoo pages (`/web/login`, `/my/home`, `/contactus`) remain isolated from Mansmith's dark theme.
- **Website Builder Snippets (`views/snippets/`)**: `Mansmith Hero Banner`, `Mansmith Conferences Grid`, `Mansmith Awards Grid`, `Mansmith Training Group`, and `Mansmith Program Inquiry Desk` registered under the **Mansmith** group in `website.snippets`.
- **Safe Upgrades**: `website.page` records and `views/website_menus.xml` use `noupdate="1"` so `-u mansmith_v2` preserves Website Builder and Menu Editor changes.
- **Inquiry Backend (`mansmith.inquiry`)**: `POST /mansmith/inquiry` with CSRF validation persists inquiries to PostgreSQL. Internal staff (`base.group_user`) manage inquiries via **Website → Configuration → Mansmith Inquiries** with search/filters, status workflow buttons, and Odoo chatter.

## Local Odoo 19 Setup (Docker Compose on `http://localhost:8069`)
```bash
cp .env.example .env
# Edit .env with strong local passwords
docker compose up -d
```

Install the module:
```bash
docker compose exec web odoo -d mansmith_dev -i mansmith_v2 --stop-after-init
docker compose restart web
```

Upgrade after edits:
```bash
docker compose exec web odoo -d mansmith_dev -u mansmith_v2 --stop-after-init
docker compose restart web
```

## Local Vite Preview Scripts
- `npm run dev` — Serves the interactive `mansmith_v2/` preview on port 3000
- `npm run build` — Outputs a standalone static frontend build to `dist/`
- `npm run lint` — Type-checks with TypeScript
