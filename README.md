# Mansmith and Fielders, Inc. (`mansmith_v2`)

Literal native **Odoo 19 Website** for Mansmith and Fielders, Inc. — reproducing the exact Mansmith header, top social/phone bar, gold-active navigation, Upcoming Event banner, all Home sections, cinema footer, and all sub-pages as **9 fully editable `website.page` records**.

## Editable Odoo 19 Pages

- `/` — Home (Hero, Featured Events carousel with all 3 editable slides, Testimonials, Conferences, Awards, Courses Offered + live 3D Gold Prism, Practice Tracks, Training Group, Books & Publications, Partners, Contact Desk)
- `/about-us` — About Us
- `/who-we-are` — Who We Are (35-Slide Deck + PDF download)
- `/conferences` — Conferences (8 flagship summits)
- `/awards` — Awards (5 national awards)
- `/public-schedule` — Public Schedule (2026 seminars with live search)
- `/in-house` — In-House Seminars
- `/books` — Books (live interactive 3D Book Stage + 7-title catalog)
- `/privacy-policy` — Privacy Policy

Legacy URLs (`/mansmith`, `/mansmith/3d`, `/3d`) redirect (`301`) to `/`.

## How Live Interactivity Works With Odoo Edit Mode

`mansmith_v2/static/src/js/mansmith_odoo_live.js` enhances the server-rendered editable HTML with:
- Light / Dark theme toggle
- Upcoming Event banner Hide / Show & mobile menu toggle
- Featured Events carousel arrows & slide dock pills (in Edit mode, all 3 slides expand vertically so every slide can be edited directly)
- Filter tabs (Conferences, Awards, Training Group, Partners), horizontal track arrows, and Practice Track disclosures
- Live Three.js **3D Gold Prism** (Home) and **3D Book Stage** (`/books`), automatically torn down while editing so Odoo never saves `<canvas>` tags into the view

## Odoo 19 Setup / Upgrade

1. Copy `mansmith_v2/` into your Odoo 19 custom addons path.
2. Restart Odoo, update the Apps list, and install or upgrade **Mansmith and Fielders, Inc.** (`mansmith_v2`).
3. Visit `/` and click **Edit** in Odoo to edit any text, image, link, banner, or section across the site.

## Local Preview Scripts

- `npm run dev` — Serves the interactive `mansmith_v2/` preview on port 3000
- `npm run build` — Outputs a standalone static frontend build to `dist/`
- `npm run lint` — Type-checks with TypeScript
