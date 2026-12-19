{
    "name": "Mansmith and Fielders, Inc.",
    "version": "19.0.2.1.0",
    "category": "Website",
    "summary": "Interactive 3D showcase website served directly as the Home page (/) for Mansmith and Fielders, Inc.",
    "description": (
        "Odoo 19 Website module that serves the interactive Three.js 3D Mansmith showcase "
        "directly as the website Home page (/). Legacy /mansmith and /mansmith/3d routes "
        "redirect to /."
    ),
    "author": "Mansmith and Fielders, Inc.",
    "license": "LGPL-3",
    "depends": ["website"],
    "data": [
        "views/website_templates.xml",
    ],
    "installable": True,
    "application": True,
}
