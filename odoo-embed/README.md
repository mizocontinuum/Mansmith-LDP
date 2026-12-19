# Option 2: Odoo Online Setup Guide (Hosted Static + Tiny Embed)

This lets you show the complete **Mansmith Executive 3D Showcase** (all 9 pages, 80 images, 35-page PDF, and 3D WebGL stages) inside **Odoo Online** without installing Python addons, uploading 80 images one by one, or risking CSS conflicts with Odoo's Bootstrap layout.

## Step 1: Build the Static Bundle
```bash
npm run build
```
This creates a self-contained `dist/` folder containing:
- `dist/index.html` (with all HTML templates pre-bundled)
- `dist/mansmith_v2/static/` (CSS, JS, images, PDF, and Three.js vendor)
- `dist/_headers` (ready for Cloudflare Pages / Netlify)

## Step 2: Host `dist/` for Free
Choose either one:
- **Cloudflare Pages**: Go to Cloudflare Dashboard → Workers & Pages → Create → Upload assets → upload the **`dist/`** folder.
- **Netlify Drop**: Open `app.netlify.com/drop` and drag-and-drop the **`dist/`** folder.

Copy the live HTTPS URL it gives you (example: `https://mansmith-showcase.pages.dev`).

> Note: Deploy `dist/` at the domain **root** (as Cloudflare Pages and Netlify do by default) so `/mansmith_v2/static/...` paths resolve automatically.

## Step 3: Paste into Odoo Online
1. Open your Odoo Website → **Edit** on the page where you want the showcase to appear.
2. Drag an **Embed Code** block onto the page.
3. Open `odoo-embed/embed-snippet.html`, replace **`https://YOUR-HOSTED-URL`** with your live URL, and paste it into the Embed Code block.
4. Click **Save**.

## Optional: Direct Route Links
You can point the `src` attribute to any specific page if you want multiple Odoo pages:
- `#home` — Home & 3D Courses Showcase
- `#about-us` — About Us
- `#who-we-are` — Who We Are (35-slide deck + PDF preview)
- `#conferences` — Conferences
- `#awards` — Awards
- `#public-schedule` — Public Schedule
- `#in-house` — In-House Seminars
- `#books` — 3D Books Showcase
- `#privacy-policy` — Privacy Policy

## Optional: Native Odoo CRM / Orders
Because this is a pure frontend showcase (`localStorage` state only), add a native Odoo **Contact Form** or **eCommerce** block below the embed if you want inquiries or orders saved directly into your Odoo CRM/Sales database.
