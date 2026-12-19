{
    "name": "Mansmith and Fielders, Inc.",
    "version": "19.0.2.2.0",
    "category": "Website",
    "summary": "Hybrid Odoo 19 Website Builder Home (/) with live Three.js 3D stages plus full standalone 3D view at /3d.",
    "description": (
        "Odoo 19 Website module featuring an editable Hybrid Website Builder Home page (/) "
        "powered by website.layout with live Three.js 3D Gold Prism and 3D Book Podium slots, "
        "plus the full standalone interactive 3D showcase at /3d."
    ),
    "author": "Mansmith and Fielders, Inc.",
    "license": "LGPL-3",
    "depends": ["website"],
    "data": [
        "views/website_templates.xml",
    ],
    "assets": {
        "web.assets_frontend": [
            "mansmith_v2/static/src/css/hybrid_odoo.css",
        ],
    },
    "installable": True,
    "application": True,
}
