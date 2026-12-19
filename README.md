# Mansmith and Fielders, Inc. (`mansmith_v2`)

Odoo 19 Website module for Mansmith and Fielders, Inc. running in **Hybrid Website Builder mode**:

- **`/` (Home — Editable in Odoo + Live 3D)**: Native `website.page` wrapped in `website.layout` so you can click **Edit** in Odoo 19 to edit text, headings, buttons, links, images, and drop snippets — while the live **Three.js 3D Gold Prism** and interactive 360° **3D Book Podium** mount safely in non-editable slots (`o_not_editable`). WebGL canvases are automatically torn down while editing so Odoo never saves `<canvas>` tags into the view.
- **`/3d` (and `/mansmith/3d`)**: Full standalone interactive 3D SPA with all hash-routed views, drawers, modals, and the 35-slide deck.
- **`/mansmith`**: Redirects (`301`) to `/`.

## Odoo Module Structure

```text
mansmith_v2/
├── __init__.py
├── __manifest__.py              # version 19.0.2.2.0
├── controllers/
│   ├── __init__.py
│   └── main.py                  # Serves editable Hybrid Home (/), full 3D (/3d), redirects /mansmith
├── views/
│   └── website_templates.xml    # Editable Hybrid website.page (/) + standalone showcase_3d_page (/3d)
└── static/
    ├── lib/three/three-studio-vendor.js
    └── src/
        ├── css/
        │   ├── hybrid_odoo.css  # Scoped styles for Odoo Hybrid Home (keeps editor chrome clean)
        │   └── mansmith.css     # Full CSS for /3d standalone app & Vite preview
        ├── doc/Mansmith_-_Who_We_Are_3fb031ca.pdf
        ├── img/                 # All site images, 35 slides, SVG book covers & media/
        ├── js/
        │   ├── hybrid_3d_mount.js # Mounts live 3D Prism & Book Podium on / (auto-pauses in Edit mode)
        │   └── ...                # Full 3D SPA runtime for /3d & Vite preview
        └── templates/             # Modular HTML templates for /3d & Vite preview
```

## Odoo 19 Setup / Upgrade

1. Copy `mansmith_v2/` into your Odoo 19 custom addons path.
2. Restart Odoo, update the Apps list, and install or upgrade **Mansmith and Fielders, Inc.** (`mansmith_v2`).
3. Visit `/` and click **Edit** in the top-right Odoo bar to edit text, images, buttons, and layout directly.
4. Click **Launch Full 3D Experience** (or visit `/3d`) to open the full standalone 3D app.

## Local Preview Scripts

- `npm run dev` — Serves the interactive `mansmith_v2/` 3D preview on port 3000
- `npm run build` — Outputs a standalone static frontend build to `dist/`
- `npm run lint` — Type-checks with TypeScript
