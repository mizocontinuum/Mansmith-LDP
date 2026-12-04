# -*- coding: utf-8 -*-
from odoo import api, fields, models


class MansmithRegistration(models.Model):
    _name = 'mansmith.registration'
    _description = 'Mansmith Seat Reservation Request'
    _order = 'submitted_at desc, id desc'

    name = fields.Char(string='Reference', compute='_compute_name', store=True)
    delegate_email = fields.Char(string='Delegate Confirmation Email', required=True)
    seat_count = fields.Integer(string='Total Seats', default=1, required=True)
    total_amount = fields.Float(string='Estimated Total (PHP)', digits=(12, 2))
    line_summary = fields.Text(string='Selected Programs')
    state = fields.Selection(
        [
            ('pending', 'Pending Billing'),
            ('confirmed', 'Confirmed'),
            ('cancelled', 'Cancelled'),
        ],
        default='pending',
        required=True,
    )
    submitted_at = fields.Datetime(default=fields.Datetime.now, readonly=True)

    @api.depends('delegate_email', 'submitted_at')
    def _compute_name(self):
        for rec in self:
            stamp = rec.submitted_at.strftime('%Y%m%d') if rec.submitted_at else 'NEW'
            rec.name = f"MS-{stamp}-{rec.id or 0}"
