# -*- coding: utf-8 -*-
{
    'name': 'Mansmith Executive 3D Showcase',
    'version': '19.0.2.0.0',
    'category': 'Website/Theme',
    'summary': 'Complete Odoo Website & OWL 2 showcase for Mansmith and Fielders featuring 3D Three.js architectural stages, programs, inquiries, and delegate registrations.',
    'description': """
Mansmith Executive 3D Showcase for Odoo
=======================================
Pure Odoo module combining Python ORM models, JSON-RPC controllers, backend list/form views,
QWeb Website Builder snippets, OWL 2 public_components, reactive store service, Three.js WebGL stages,
and modular SCSS styling:
- Featured Executive Events & Calendar Invite (.ics) export
- 3D Spatial Testimonials Architectural Rotunda (Three.js + multi-plane OWL carousel)
- Conferences & Awards horizontal plinth carousels with custom SVG marks
- Courses Offered 3D Prism Constellation Stage (Three.js)
- Executive Practice Tracks & Upcoming Events Queue
- Mansmith Training Group Divisions
- Mentor Publications Studio Showcase
- Validated Program Inquiry Form & Registration Bag Drawer backed by ORM models
    """,
    'author': 'Mansmith and Fielders, Inc.',
    'website': 'https://mansmith.net',
    'depends': [
        'website',
    ],
    'data': [
        'security/ir.model.access.csv',
        'data/mansmith_seed_data.xml',
        'views/backend/mansmith_views.xml',
        'views/snippets/s_navbar.xml',
        'views/snippets/s_hero_featured.xml',
        'views/snippets/s_testimonials_3d.xml',
        'views/snippets/s_conferences_awards.xml',
        'views/snippets/s_courses_3d.xml',
        'views/snippets/s_practice_events.xml',
        'views/snippets/s_training_group.xml',
        'views/snippets/s_publications.xml',
        'views/snippets/s_partners.xml',
        'views/snippets/s_inquiries_footer.xml',
        'views/snippets/snippets_registry.xml',
        'views/pages/showcase_page.xml',
    ],
    'assets': {
        'web.assets_frontend': [
            'mansmith_3d_showcase/static/src/scss/mansmith_3d_showcase.scss',
            'mansmith_3d_showcase/static/lib/three/three-studio-vendor.js',
            'mansmith_3d_showcase/static/src/data/mansmith_catalog.js',
            'mansmith_3d_showcase/static/src/services/mansmith_store_service.js',
            'mansmith_3d_showcase/static/src/stage3d/webgl_utils.js',
            'mansmith_3d_showcase/static/src/stage3d/courses_prism_stage.js',
            'mansmith_3d_showcase/static/src/stage3d/testimonials_rotunda_stage.js',
            'mansmith_3d_showcase/static/src/stage3d/books_showcase_stage.js',
            'mansmith_3d_showcase/static/src/components/navbar/navbar.xml',
            'mansmith_3d_showcase/static/src/components/navbar/navbar.js',
            'mansmith_3d_showcase/static/src/components/about_page/about_page.xml',
            'mansmith_3d_showcase/static/src/components/about_page/about_page.js',
            'mansmith_3d_showcase/static/src/components/awards_page/awards_page.xml',
            'mansmith_3d_showcase/static/src/components/awards_page/awards_page.js',
            'mansmith_3d_showcase/static/src/components/books_page/books_page.xml',
            'mansmith_3d_showcase/static/src/components/books_page/books_page.js',
            'mansmith_3d_showcase/static/src/components/conferences_page/conferences_page.xml',
            'mansmith_3d_showcase/static/src/components/conferences_page/conferences_page.js',
            'mansmith_3d_showcase/static/src/components/events_page/events_page.xml',
            'mansmith_3d_showcase/static/src/components/events_page/events_page.js',
            'mansmith_3d_showcase/static/src/components/in_house_page/in_house_page.xml',
            'mansmith_3d_showcase/static/src/components/in_house_page/in_house_page.js',
            'mansmith_3d_showcase/static/src/components/privacy_policy_page/privacy_policy_page.xml',
            'mansmith_3d_showcase/static/src/components/privacy_policy_page/privacy_policy_page.js',
            'mansmith_3d_showcase/static/src/components/featured_events/featured_events.xml',
            'mansmith_3d_showcase/static/src/components/featured_events/featured_events.js',
            'mansmith_3d_showcase/static/src/components/testimonials_3d/testimonials_3d.xml',
            'mansmith_3d_showcase/static/src/components/testimonials_3d/testimonials_3d.js',
            'mansmith_3d_showcase/static/src/components/conferences_awards/conferences_awards.xml',
            'mansmith_3d_showcase/static/src/components/conferences_awards/conferences_awards.js',
            'mansmith_3d_showcase/static/src/components/courses_3d/courses_3d.xml',
            'mansmith_3d_showcase/static/src/components/courses_3d/courses_3d.js',
            'mansmith_3d_showcase/static/src/components/practice_events/practice_events.xml',
            'mansmith_3d_showcase/static/src/components/practice_events/practice_events.js',
            'mansmith_3d_showcase/static/src/components/training_group/training_group.xml',
            'mansmith_3d_showcase/static/src/components/training_group/training_group.js',
            'mansmith_3d_showcase/static/src/components/publications_showcase/publications_showcase.xml',
            'mansmith_3d_showcase/static/src/components/publications_showcase/publications_showcase.js',
            'mansmith_3d_showcase/static/src/components/partners_showcase/partners_showcase.xml',
            'mansmith_3d_showcase/static/src/components/partners_showcase/partners_showcase.js',
            'mansmith_3d_showcase/static/src/components/footer_cinema/footer_cinema.xml',
            'mansmith_3d_showcase/static/src/components/footer_cinema/footer_cinema.js',
            'mansmith_3d_showcase/static/src/components/inquiries_footer/inquiries_footer.xml',
            'mansmith_3d_showcase/static/src/components/inquiries_footer/inquiries_footer.js',
            'mansmith_3d_showcase/static/src/components/drawers_modals/drawers_modals.xml',
            'mansmith_3d_showcase/static/src/components/drawers_modals/drawers_modals.js',
            'mansmith_3d_showcase/static/src/components/showcase_app/showcase_app.xml',
            'mansmith_3d_showcase/static/src/components/showcase_app/showcase_app.js',
        ],
    },
    'images': [
        'static/description/icon.png',
    ],
    'installable': True,
    'application': True,
    'auto_install': False,
    'license': 'LGPL-3',
}
