from odoo import fields, models


class MansmithInquiry(models.Model):
    _name = "mansmith.inquiry"
    _description = "Mansmith Program Inquiry"
    _inherit = ["mail.thread", "mail.activity.mixin"]
    _order = "create_date desc, id desc"

    name = fields.Char(string="Full Name", required=True, tracking=True)
    company = fields.Char(string="Company / Organization", tracking=True)
    email = fields.Char(string="Work Email", required=True, tracking=True)
    phone = fields.Char(string="Mobile Number")
    topic = fields.Char(string="Program / Subject", tracking=True)
    message = fields.Text(string="Team Size & Objectives", required=True)
    state = fields.Selection(
        [
            ("new", "New"),
            ("contacted", "Contacted"),
            ("closed", "Closed"),
        ],
        string="Status",
        default="new",
        required=True,
        tracking=True,
    )
    website_id = fields.Many2one("website", string="Website", ondelete="set null")

    def action_mark_contacted(self):
        self.write({"state": "contacted"})

    def action_mark_closed(self):
        self.write({"state": "closed"})

    def action_reopen(self):
        self.write({"state": "new"})
