# -*- coding: utf-8 -*-
import re

from odoo import http
from odoo.http import request

EMAIL_RE = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')


class MansmithShowcaseController(http.Controller):
    @http.route('/mansmith-showcase', type='http', auth='public', website=True, sitemap=True)
    def mansmith_showcase_page(self, **kwargs):
        return request.render('mansmith_3d_showcase.mansmith_showcase_page_template')

    @http.route('/mansmith/api/catalog', type='http', auth='public', website=True, methods=['GET'], csrf=False)
    def get_catalog(self, **kwargs):
        env = request.env
        testimonials = env['mansmith.testimonial'].sudo().search_read(
            [('website_published', '=', True)],
            ['index_label', 'metric_value', 'outcome', 'quote', 'author', 'role', 'program_tag'],
        )
        publications = env['mansmith.publication'].sudo().search_read(
            [('website_published', '=', True)],
            ['index_label', 'name', 'editors', 'format_label', 'summary', 'topics', 'shopee_url'],
        )
        programs = env['mansmith.program'].sudo().search_read(
            [('website_published', '=', True)],
            [
                'code', 'name', 'subtitle', 'category', 'discipline',
                'schedule_status', 'date_label', 'time_label', 'format_label',
                'venue_label', 'month_label', 'day_label', 'image_url',
                'poster_crop', 'faculty', 'audience', 'price_php', 'price_note',
            ],
        )
        awards = env['mansmith.award'].sudo().search_read(
            [('website_published', '=', True)],
            [
                'code', 'index_label', 'acronym', 'name', 'track',
                'cadence', 'crop_class', 'tagline', 'description', 'eligibility',
            ],
        )
        inhouse_modules = env['mansmith.inhouse'].sudo().search_read(
            [('website_published', '=', True)],
            [
                'code', 'index_label', 'name', 'icon_key', 'pillar_tag',
                'audience', 'delivery_format', 'summary', 'bullet_points',
            ],
        )
        return request.make_json_response({
            'testimonials': testimonials,
            'publications': publications,
            'programs': programs,
            'awards': awards,
            'inhouse': inhouse_modules,
        })

    @http.route('/mansmith/api/inquiry', type='jsonrpc', auth='public', website=True)
    def submit_inquiry(self, name='', organization='', email='', phone='', topic='', message='', **kwargs):
        clean_name = (name or '').strip()
        clean_email = (email or '').strip()
        clean_message = (message or '').strip()
        clean_topic = (topic or '2026 Mansmith Prosperity Forum').strip()

        if not clean_name:
            return {'ok': False, 'error': 'Please enter your full name.'}
        if not EMAIL_RE.match(clean_email):
            return {'ok': False, 'error': 'Please enter a valid work email address.'}
        if not clean_message:
            return {'ok': False, 'error': 'Please share a brief note about your inquiry.'}

        record = request.env['mansmith.inquiry'].sudo().create({
            'name': clean_name,
            'organization': (organization or '').strip(),
            'email': clean_email,
            'phone': (phone or '').strip(),
            'topic': clean_topic,
            'message': clean_message,
        })
        return {'ok': True, 'id': record.id}

    @http.route('/mansmith/api/reservation', type='jsonrpc', auth='public', website=True)
    def submit_reservation(self, delegate_email='', items=None, **kwargs):
        clean_email = (delegate_email or '').strip()
        if not EMAIL_RE.match(clean_email):
            return {'ok': False, 'error': 'Enter a valid email address for booking confirmation.'}

        items = items if isinstance(items, list) else []
        if not items:
            return {'ok': False, 'error': 'Your registration bag is empty.'}

        total_seats = 0
        total_amount = 0.0
        lines = []
        for item in items:
            qty = max(1, int(item.get('quantity') or 1))
            price = float(item.get('pricePhp') or 0.0)
            title = str(item.get('title') or 'Seminar Seat').strip()
            total_seats += qty
            total_amount += qty * price
            lines.append(f"{qty}x {title} (PHP {price:,.0f})")

        record = request.env['mansmith.registration'].sudo().create({
            'delegate_email': clean_email,
            'seat_count': total_seats,
            'total_amount': total_amount,
            'line_summary': '\n'.join(lines),
        })
        return {'ok': True, 'id': record.id, 'reference': record.name}
