# -*- coding: utf-8 -*-
from odoo import fields, models


class MansmithProgram(models.Model):
    _name = 'mansmith.program'
    _description = 'Mansmith Seminar & Conference Program'
    _order = 'sequence, id'

    sequence = fields.Integer(default=10)
    active = fields.Boolean(default=True)
    website_published = fields.Boolean(string='Published on Website', default=True)

    code = fields.Char(required=True, index=True)
    name = fields.Char(string='Program Title', required=True)
    subtitle = fields.Char()
    category = fields.Selection(
        [
            ('Conferences', 'Conferences'),
            ('Public Schedule', 'Public Schedule'),
            ('In-House', 'In-House'),
        ],
        required=True,
        default='Public Schedule',
    )
    date_label = fields.Char(string='Schedule Date')
    time_label = fields.Char(string='Session Hours')
    format_label = fields.Char(string='Delivery Format')
    faculty = fields.Char()
    audience = fields.Char()
    price_php = fields.Float(string='Fee (PHP)', digits=(12, 2))
    price_note = fields.Char(string='Rate Note')


class MansmithTestimonial(models.Model):
    _name = 'mansmith.testimonial'
    _description = 'Mansmith Client Executive Testimonial'
    _order = 'sequence, id'

    sequence = fields.Integer(default=10)
    active = fields.Boolean(default=True)
    website_published = fields.Boolean(string='Published on Website', default=True)

    index_label = fields.Char(string='Index', required=True)
    metric_value = fields.Char(string='Headline Metric', required=True)
    outcome = fields.Char(string='Outcome Title', required=True)
    quote = fields.Text(required=True)
    author = fields.Char(required=True)
    role = fields.Char(required=True)
    program_tag = fields.Char(string='Program Track', required=True)


class MansmithPublication(models.Model):
    _name = 'mansmith.publication'
    _description = 'Mansmith Mentor Publication'
    _order = 'sequence, id'

    sequence = fields.Integer(default=10)
    active = fields.Boolean(default=True)
    website_published = fields.Boolean(string='Published on Website', default=True)

    index_label = fields.Char(string='Edition Index', required=True)
    name = fields.Char(string='Book Title', required=True)
    editors = fields.Char(required=True)
    format_label = fields.Char(string='Format', required=True)
    summary = fields.Text(required=True)
    topics = fields.Char()
    shopee_url = fields.Char(string='Shopee URL')
