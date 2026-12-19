{
    "name": "Mansmith and Fielders, Inc.",
    "version": "19.0.3.0.0",
    "category": "Website",
    "summary": "1:1 editable native Odoo 19 Website matching the full Mansmith design across 9 website.page routes with live 3D stages and inquiry backend.",
    "description": (
        "Native Odoo 19 Website module reproducing the Mansmith header, announcement bar, "
        "Home sections, cinema footer, and all 8 sub-pages as editable website.page records, "
        "plus drag-and-drop Website Builder snippets, live Three.js 3D stages that auto-pause "
        "in Edit mode, and a CSRF-protected mansmith.inquiry backend model."
    ),
    "author": "Mansmith and Fielders, Inc.",
    "license": "LGPL-3",
    "depends": ["base", "web", "mail", "website"],
    "data": [
        "security/ir.model.access.csv",
        "views/inquiry_views.xml",
        "views/website_templates.xml",
        "views/website_menus.xml",
        "views/snippets/s_mansmith_hero.xml",
        "views/snippets/s_mansmith_conferences.xml",
        "views/snippets/s_mansmith_awards.xml",
        "views/snippets/s_mansmith_training.xml",
        "views/snippets/s_mansmith_inquiries.xml",
        "views/snippets/snippets.xml",
    ],
    "assets": {
        "web.assets_frontend": [
            "mansmith_v2/static/src/css/mansmith.css",
            "mansmith_v2/static/src/css/mansmith_odoo_compat.css",
        ],
    },
    "installable": True,
    "application": True,
}
