# Mansmith Executive 3D Showcase (`mansmith_3d_showcase`) — Odoo v19

Complete Odoo 19 module featuring OWL 2 `public_components`, QWeb Website Builder snippets, Three.js WebGL stages, Python ORM models, JSON-RPC controllers, and modular SCSS.

## Directory Structure

- `models/` — `mansmith.program`, `mansmith.testimonial`, `mansmith.publication`, `mansmith.inquiry`, `mansmith.registration`
- `controllers/main.py` — `/mansmith-showcase` page route, `/mansmith/api/catalog`, `/mansmith/api/inquiry` (`jsonrpc`), `/mansmith/api/reservation` (`jsonrpc`)
- `security/ir.model.access.csv` — Public read for catalog models, public create for inquiries/registrations, full website manager access
- `data/mansmith_seed_data.xml` — Pre-seeded showcase records
- `views/backend/mansmith_views.xml` — Odoo 19 `<list>` and `<form>` views and Website configuration menus
- `views/snippets/` — Modular `<owl-component>` snippets and `website.snippets` registration
- `views/pages/showcase_page.xml` — Pre-built `/mansmith-showcase` website page
- `static/src/data/mansmith_catalog.js` — Frontend domain catalog & asset URLs
- `static/src/services/mansmith_store_service.js` — Reactive OWL store service & JSON-RPC actions
- `static/src/stage3d/` — Three.js architectural rotunda & 3D prism constellation WebGL stages
- `static/src/components/` — Modular OWL 2 components + `.xml` QWeb templates
- `static/src/scss/` — Modular SCSS (`_tokens.scss`, `_base.scss`, `_sections.scss`, `_modals_drawers.scss`, `mansmith_3d_showcase.scss`)

## Installation in Odoo v19

1. Copy `mansmith_3d_showcase` into your Odoo 19 custom addons path.
2. Restart Odoo and update the Apps list.
3. Install **Mansmith Executive 3D Showcase**.
4. Visit `/mansmith-showcase` or drag any Mansmith snippet inside Website Builder.
