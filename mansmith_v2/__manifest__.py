{
    "name": "Mansmith Website",
    "version": "19.0.2.0.0",
    "category": "Website",
    "summary": "Executive learning, conferences, awards, mentor publications, and 3D showcase website for Mansmith and Fielders, Inc.",
    "description": (
        "Odoo 19 Website Builder module with native editable QWeb snippets, "
        "scoped CSS assets, static media/PDF assets, and an optional standalone "
        "Three.js 3D showcase route under /mansmith/3d."
    ),
    "author": "Mansmith and Fielders, Inc.",
    "license": "LGPL-3",
    "depends": ["website"],
    "data": [
        "views/snippets/mansmith_snippets.xml",
        "views/snippets/mansmith_page_snippets.xml",
        "views/snippets/mansmith_snippets_registry.xml",
        "views/website_templates.xml",
    ],
    "assets": {
        "web.assets_frontend": [
            "mansmith_v2/static/src/css/odoo_snippets.css",
        ],
    },
    "installable": True,
    "application": True,
}
