import json

from odoo import http
from odoo.addons.website.controllers.main import Website
from odoo.http import request


class MansmithWebsiteController(Website):
    @http.route("/", type="http", auth="public", website=True, sitemap=True)
    def index(self, **kw):
        website = getattr(request, "website", None)
        page = request.env.ref("mansmith_v2.page_mansmith_home", raise_if_not_found=False)
        if page and page.sudo().view_id:
            page_sudo = page.sudo()
            website_matches = not page_sudo.website_id or (website and page_sudo.website_id.id == website.id)
            homepage_url = (website.homepage_url or "/") if website else "/"
            if website_matches and homepage_url == "/":
                return request.render(
                    page_sudo.view_id.key,
                    {
                        "main_object": page_sudo,
                    },
                )
        return super().index(**kw)

    @http.route(
        ["/mansmith", "/mansmith/3d", "/3d"],
        type="http",
        auth="public",
        website=True,
        sitemap=False,
    )
    def redirect_legacy_mansmith(self, **kw):
        return request.redirect("/", code=301)

    @http.route(
        "/mansmith/inquiry",
        type="http",
        auth="public",
        methods=["POST"],
        website=True,
        csrf=True,
    )
    def submit_inquiry(self, **post):
        name = (post.get("name") or "").strip()[:200]
        company = (post.get("company") or "").strip()[:200]
        email = (post.get("email") or "").strip()[:200]
        phone = (post.get("phone") or "").strip()[:100]
        topic = (post.get("topic") or "General Program Inquiry").strip()[:250]
        message = (post.get("message") or "").strip()[:4000]

        if not name or not email or not message:
            return request.make_response(
                json.dumps({"ok": False, "error": "Please complete your name, email, and message."}),
                headers=[("Content-Type", "application/json")],
                status=400,
            )

        if "@" not in email or "." not in email.split("@")[-1]:
            return request.make_response(
                json.dumps({"ok": False, "error": "Please enter a valid work email address."}),
                headers=[("Content-Type", "application/json")],
                status=400,
            )

        website = getattr(request, "website", None)
        rec = (
            request.env["mansmith.inquiry"]
            .sudo()
            .create(
                {
                    "name": name,
                    "company": company,
                    "email": email,
                    "phone": phone,
                    "topic": topic,
                    "message": message,
                    "website_id": website.id if website else False,
                }
            )
        )
        return request.make_response(
            json.dumps({"ok": True, "id": rec.id}),
            headers=[("Content-Type", "application/json")],
            status=200,
        )
