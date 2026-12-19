# Mansmith and Fielders, Inc. (`mansmith_v2`)

Odoo 19 Website module for Mansmith and Fielders, Inc. — serving the interactive **Three.js 3D showcase** directly as the **Home page (`/`)**.

The previous multi-page `Mansmith Website` records, dropdown menus, and QWeb snippet blocks have been removed. Legacy `/mansmith` and `/mansmith/3d` URLs automatically redirect to `/`.

## Odoo Module Structure

```text
mansmith_v2/
├── __init__.py
├── __manifest__.py              # version 19.0.2.1.0
├── controllers/
│   ├── __init__.py
│   └── main.py                  # Overrides Home (/) to render the 3D showcase; redirects /mansmith & /mansmith/3d
├── views/
│   └── website_templates.xml    # QWeb template for the 3D Home experience
└── static/
    ├── lib/three/three-studio-vendor.js
    └── src/
        ├── css/
        │   └── mansmith.css     # Full CSS for the 3D Home & Vite preview
        ├── doc/Mansmith_-_Who_We_Are_3fb031ca.pdf
        ├── img/                 # All site images, 35 slides, SVG book covers & media/
        ├── js/                  # Interactive 3D SPA runtime (hash-routed views)
        └── templates/           # Modular HTML templates for the 3D SPA
```

## Views Inside the 3D Home App

All pages are navigated inside the 3D SPA via hash routes on `/`:

- `/#home` — Home (Featured Events, Testimonials, Conferences & Awards, 3D Courses, Practice Tracks, Training Group, 3D Books, Partners, Contact)
- `/#about-us` — About Us
- `/#who-we-are` — Who We Are (35-Slide Gallery + PDF)
- `/#conferences` — Conferences
- `/#awards` — Awards
- `/#public-schedule` — Public Schedule
- `/#in-house` — In-House Seminars
- `/#books` — Books & Publications
- `/#privacy-policy` — Privacy Policy

## Odoo 19 Setup / Upgrade

1. Copy the entire `mansmith_v2/` folder into your Odoo 19 custom addons path.
2. Restart Odoo, update the Apps list, and install or upgrade **Mansmith and Fielders, Inc.** (`mansmith_v2`).
   - Upgrading removes the old `Mansmith Website` pages, menu items, and snippet blocks.
3. Visit `/` to view the interactive 3D Home experience directly.

## Local Preview Scripts

- `npm run dev` — Serves the interactive `mansmith_v2/` 3D Home on port 3000
- `npm run build` — Outputs a standalone static frontend build to `dist/`
- `npm run lint` — Type-checks with TypeScript
