import { mount } from "@odoo/owl";

// 1. Load Odoo 19 addon SCSS directly
import "../odoo19_addons/mansmith_3d_showcase/static/src/scss/mansmith_3d_showcase.scss";

// 2. Populate Three.js vendor global (same UMD bundle used in Odoo 19 web.assets_frontend)
import "../odoo19_addons/mansmith_3d_showcase/static/lib/three/three-studio-vendor.js";

// 3. Initialize Odoo 19 OWL Store Service & Register All Public Components
import "../odoo19_addons/mansmith_3d_showcase/static/src/services/mansmith_store_service.js";
import { MansmithShowcaseApp } from "../odoo19_addons/mansmith_3d_showcase/static/src/components/showcase_app/showcase_app.js";

// 4. Import QWeb XML Templates from the Odoo 19 addon
import navbarXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/navbar/navbar.xml?raw";
import aboutPageXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/about_page/about_page.xml?raw";
import featuredEventsXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/featured_events/featured_events.xml?raw";
import testimonials3dXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/testimonials_3d/testimonials_3d.xml?raw";
import conferencesAwardsXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/conferences_awards/conferences_awards.xml?raw";
import courses3dXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/courses_3d/courses_3d.xml?raw";
import practiceEventsXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/practice_events/practice_events.xml?raw";
import trainingGroupXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/training_group/training_group.xml?raw";
import publicationsShowcaseXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/publications_showcase/publications_showcase.xml?raw";
import partnersShowcaseXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/partners_showcase/partners_showcase.xml?raw";
import footerCinemaXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/footer_cinema/footer_cinema.xml?raw";
import inquiriesFooterXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/inquiries_footer/inquiries_footer.xml?raw";
import drawersModalsXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/drawers_modals/drawers_modals.xml?raw";
import showcaseAppXml from "../odoo19_addons/mansmith_3d_showcase/static/src/components/showcase_app/showcase_app.xml?raw";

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
