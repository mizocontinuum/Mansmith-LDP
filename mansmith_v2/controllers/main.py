from odoo import http
from odoo.addons.website.controllers.main import Website
from odoo.http import request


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

    @http.route(["/mansmith", "/mansmith/3d", "/3d"], type="http", auth="public", website=True, sitemap=False)
    def redirect_legacy_mansmith(self, **kw):
        return request.redirect("/", code=301)
