# Mansmith Website (`mansmith_v2`)

Odoo 19 Website module for Mansmith and Fielders, Inc. — featuring **9 native editable `website.page` routes** and **22 draggable QWeb snippets** under a dedicated **Mansmith** category in the Odoo 19 Website Builder, plus an optional interactive **3D WebGL showcase** route (`/mansmith/3d`) that also runs live in the Vite preview server.

## Odoo 19 Editable Pages

All 9 pages are registered as native `website.page` records with a dropdown menu under **Mansmith Website**:

- `/mansmith` — Home
- `/mansmith/about-us` — About Us (Methodology, LEADS Core Values, Partners, Speakers Bureau)
- `/mansmith/who-we-are` — Who We Are (4 Key Partners, 12 National Advocacies, 35-Slide Gallery + PDF)
- `/mansmith/conferences` — Conferences (8 Flagship Annual Summits)
- `/mansmith/awards` — Awards (5 Industry Distinctions)
- `/mansmith/public-schedule` — Public Schedule (2026 Seminars Calendar)
- `/mansmith/in-house` — In-House Seminars (Modules + Pivot Lab)
- `/mansmith/books` — Books & Publications (7 Titles + Executive Library Bundle)
- `/mansmith/privacy-policy` — Privacy Policy (Handling Rules, Obligations, Security Actions)

Plus the optional standalone Three.js interactive experience at `/mansmith/3d`.

## Odoo Module Structure

```text
mansmith_v2/
├── __init__.py
├── __manifest__.py              # version 19.0.2.0.0
├── controllers/
│   ├── __init__.py
│   └── main.py                  # /mansmith/3d interactive 3D route
├── views/
│   ├── website_templates.xml    # 9 Odoo 19 website.page records, dropdown menu, & 3D route
│   └── snippets/
│       ├── mansmith_snippets.xml          # 10 Home QWeb snippet blocks
│       ├── mansmith_page_snippets.xml     # 12 Sub-page QWeb snippet blocks
│       └── mansmith_snippets_registry.xml # Registers all 22 blocks under "Mansmith" group
└── static/
    ├── lib/three/three-studio-vendor.js
    └── src/
        ├── css/
        │   ├── odoo_snippets.css # Scoped CSS for Odoo 19 Website Builder snippets
        │   └── mansmith.css      # Full CSS for standalone /mansmith/3d & Vite preview
        ├── doc/Mansmith_-_Who_We_Are_3fb031ca.pdf
        ├── img/                  # All site images, 35 slides, SVG book covers & media/
        ├── js/                   # Interactive 3D SPA runtime for /mansmith/3d & preview
        └── templates/            # Modular HTML templates for /mansmith/3d & preview
```

## Manual Odoo 19 Setup

1. Copy the entire `mansmith_v2/` folder into your Odoo 19 custom addons path.
2. Restart Odoo, update the Apps list, and install or upgrade **Mansmith Website** (`mansmith_v2`).
3. Visit any page under **Mansmith Website** (e.g. `/mansmith`, `/mansmith/about-us`, `/mansmith/books`) and click **Edit** to change text, swap images, edit links, reorder sections, or drag any of the 22 blocks from the **Mansmith** snippet group.
4. Visit `/mansmith/3d` for the standalone interactive Three.js 3D experience (configured via source files).

## Local Preview Scripts

- `npm run dev` — Serves the interactive `mansmith_v2/` preview on port 3000
- `npm run build` — Outputs a standalone static frontend build to `dist/`
- `npm run lint` — Type-checks with TypeScript
