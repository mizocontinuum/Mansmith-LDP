import { mount } from "@odoo/owl";

// 1. Load Odoo addon SCSS directly
import "../odoo_addons/mansmith_3d_showcase/static/src/scss/mansmith_3d_showcase.scss";

// 2. Populate Three.js vendor global (same UMD bundle used in Odoo web.assets_frontend)
import "../odoo_addons/mansmith_3d_showcase/static/lib/three/three-studio-vendor.js";

// 3. Initialize Odoo OWL Store Service & Register All Public Components
import "../odoo_addons/mansmith_3d_showcase/static/src/services/mansmith_store_service.js";
import { MansmithShowcaseApp } from "../odoo_addons/mansmith_3d_showcase/static/src/components/showcase_app/showcase_app.js";

// 4. Import QWeb XML Templates from the Odoo addon
import navbarXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/navbar/navbar.xml?raw";
import aboutPageXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/about_page/about_page.xml?raw";
import awardsPageXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/awards_page/awards_page.xml?raw";
import booksPageXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/books_page/books_page.xml?raw";
import conferencesPageXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/conferences_page/conferences_page.xml?raw";
import eventsPageXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/events_page/events_page.xml?raw";
import inHousePageXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/in_house_page/in_house_page.xml?raw";
import privacyPolicyPageXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/privacy_policy_page/privacy_policy_page.xml?raw";
import featuredEventsXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/featured_events/featured_events.xml?raw";
import testimonials3dXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/testimonials_3d/testimonials_3d.xml?raw";
import conferencesAwardsXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/conferences_awards/conferences_awards.xml?raw";
import courses3dXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/courses_3d/courses_3d.xml?raw";
import practiceEventsXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/practice_events/practice_events.xml?raw";
import trainingGroupXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/training_group/training_group.xml?raw";
import publicationsShowcaseXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/publications_showcase/publications_showcase.xml?raw";
import partnersShowcaseXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/partners_showcase/partners_showcase.xml?raw";
import footerCinemaXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/footer_cinema/footer_cinema.xml?raw";
import inquiriesFooterXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/inquiries_footer/inquiries_footer.xml?raw";
import drawersModalsXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/drawers_modals/drawers_modals.xml?raw";
import showcaseAppXml from "../odoo_addons/mansmith_3d_showcase/static/src/components/showcase_app/showcase_app.xml?raw";

function stripXmlWrapper(raw) {
    return raw
        .replace(/<\?xml[^?]*\?>/g, "")
        .replace(/<templates[^>]*>/g, "")
        .replace(/<\/templates>/g, "")
        .trim();
}

const combinedTemplates = `<templates xml:space="preserve">\n${[
    navbarXml,
    aboutPageXml,
    awardsPageXml,
    booksPageXml,
    conferencesPageXml,
    eventsPageXml,
    inHousePageXml,
    privacyPolicyPageXml,
    featuredEventsXml,
    testimonials3dXml,
    conferencesAwardsXml,
    courses3dXml,
    practiceEventsXml,
    trainingGroupXml,
    publicationsShowcaseXml,
    partnersShowcaseXml,
    footerCinemaXml,
    inquiriesFooterXml,
    drawersModalsXml,
    showcaseAppXml,
]
    .map(stripXmlWrapper)
    .join("\n")}\n</templates>`;

const target = document.getElementById("mansmith-odoo-root");
if (target) {
    mount(MansmithShowcaseApp, target, {
        templates: combinedTemplates,
        dev: false,
    });
}
