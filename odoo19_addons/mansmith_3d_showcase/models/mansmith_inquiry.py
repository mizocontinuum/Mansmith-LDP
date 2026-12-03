# -*- coding: utf-8 -*-
from odoo import fields, models


class MansmithInquiry(models.Model):
    _name = 'mansmith.inquiry'
    _description = 'Mansmith Corporate Program Inquiry'
    _order = 'submitted_at desc, id desc'

    name = fields.Char(string='Full Name', required=True)
    organization = fields.Char(string='Company / Organization')
    email = fields.Char(string='Work Email', required=True)
    phone = fields.Char(string='Mobile Number')
    topic = fields.Char(string='Program / Subject', required=True)
    message = fields.Text(string='Team Size & Objectives', required=True)
    state = fields.Selection(
        [
            ('new', 'New'),
            ('contacted', 'Contacted'),
            ('archived', 'Archived'),
        ],
        default='new',
        required=True,
    )
    submitted_at = fields.Datetime(default=fields.Datetime.now, readonly=True)
