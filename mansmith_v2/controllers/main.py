import json
import re
from pathlib import Path

from markupsafe import Markup
from odoo import http
from odoo.addons.website.controllers.main import Website
from odoo.http import request

_TEMPLATE_NAME_RE = re.compile(r'<template\b[^>]*\bdata-template="([^"]+)"')
_TEMPLATES_DIR = Path(__file__).resolve().parent.parent / "static" / "src" / "templates"


def _load_templates_json():
    """Read all static HTML component templates into a safe inline JSON payload."""
    entries = {}
    if _TEMPLATES_DIR.is_dir():
        for html_path in sorted(_TEMPLATES_DIR.rglob("*.html")):
            html = html_path.read_text(encoding="utf-8")
            match = _TEMPLATE_NAME_RE.search(html)
            if match and match.group(1):
                entries[match.group(1)] = html

    payload = json.dumps(entries, ensure_ascii=False)
    payload = (
        payload.replace("</", "<\\/")
        .replace("\u2028", "\\u2028")
        .replace("\u2029", "\\u2029")
    )
    return Markup(payload)


class MansmithWebsiteController(Website):
    @http.route("/", type="http", auth="public", website=True, sitemap=True)
    def index(self, **kw):
        page = request.env.ref("mansmith_v2.page_mansmith_home", raise_if_not_found=False)
        if page and page.sudo().view_id:
            page_sudo = page.sudo()
            return request.render(
                page_sudo.view_id.key,
                {
                    "main_object": page_sudo,
                },
            )
        return super().index(**kw)

    @http.route(["/3d", "/mansmith/3d"], type="http", auth="public", website=True, sitemap=True)
    def mansmith_showcase_3d(self, **kw):
        return request.render(
            "mansmith_v2.showcase_3d_page",
            {
                "templates_json": _load_templates_json(),
            },
        )

    @http.route("/mansmith", type="http", auth="public", website=True, sitemap=False)
    def redirect_legacy_mansmith(self, **kw):
        return request.redirect("/", code=301)
