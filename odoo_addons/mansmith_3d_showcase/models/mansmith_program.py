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
    venue_label = fields.Char(string='Venue / Platform')
    month_label = fields.Char(string='Month Abbr')
    day_label = fields.Char(string='Day Number')
    discipline = fields.Selection(
        [
            ('Leadership', 'Leadership'),
            ('Sales', 'Sales'),
            ('Marketing', 'Marketing'),
            ('Innovation', 'Innovation'),
            ('Sales Management', 'Sales Management'),
            ('Entrepreneurship', 'Entrepreneurship'),
            ('Product Strategy', 'Product Strategy'),
        ],
        string='Discipline',
        default='Marketing',
    )
    schedule_status = fields.Selection(
        [
            ('scheduled', 'Scheduled Events'),
            ('custom', 'Custom Schedule'),
            ('past', 'Past Events'),
        ],
        string='Schedule Status',
        default='scheduled',
        required=True,
    )
    image_url = fields.Char(string='Poster Image URL')
    poster_crop = fields.Boolean(string='Use Card Poster Crop', default=False)
    faculty = fields.Char()
    audience = fields.Char()
    price_php = fields.Float(string='Fee (PHP)', digits=(12, 2))
    price_note = fields.Char(string='Rate Note')


class MansmithAward(models.Model):
    _name = 'mansmith.award'
    _description = 'Mansmith National & Industry Award'
    _order = 'sequence, id'

    sequence = fields.Integer(default=10)
    active = fields.Boolean(default=True)
    website_published = fields.Boolean(string='Published on Website', default=True)

    code = fields.Char(required=True, index=True)
    index_label = fields.Char(string='Index', required=True)
    acronym = fields.Char(required=True)
    name = fields.Char(string='Award Name', required=True)
    track = fields.Char(string='Track', required=True)
    cadence = fields.Char(string='Cadence')
    crop_class = fields.Char(string='Logo Crop Class', required=True)
    tagline = fields.Text(required=True)
    description = fields.Text(required=True)
    eligibility = fields.Text(required=True)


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


class MansmithInHouse(models.Model):
    _name = 'mansmith.inhouse'
    _description = 'Mansmith In-House Training Module'
    _order = 'sequence, id'

    sequence = fields.Integer(default=10)
    active = fields.Boolean(default=True)
    website_published = fields.Boolean(string='Published on Website', default=True)

    code = fields.Char(required=True, index=True)
    index_label = fields.Char(string='Index', required=True)
    name = fields.Char(string='Module Title', required=True)
    icon_key = fields.Selection(
        [
            ('market-intelligence', 'Market Intelligence'),
            ('selling-process', 'Selling Process'),
            ('time-management', 'Time Management'),
            ('strategy', 'Executive Strategy'),
        ],
        string='Icon Key',
        default='market-intelligence',
        required=True,
    )
    pillar_tag = fields.Char(string='Pillar Track', default='In-House Corporate Training')
    audience = fields.Char(string='Target Audience')
    delivery_format = fields.Char(string='Delivery Format', default='On-Site or Live Virtual')
    summary = fields.Text(string='Overview')
    bullet_points = fields.Text(string='Curriculum Topics (one per line)', required=True)

