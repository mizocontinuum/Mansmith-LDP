/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { mansmithStore } from "../../services/mansmith_store_service";
import { AboutPage } from "../about_page/about_page";
import { AwardsPage } from "../awards_page/awards_page";
import { BooksPage } from "../books_page/books_page";
import { ConferencesAwards } from "../conferences_awards/conferences_awards";
import { ConferencesPage } from "../conferences_page/conferences_page";
import { Courses3D } from "../courses_3d/courses_3d";
import { DrawersAndModals } from "../drawers_modals/drawers_modals";
import { EventsPage } from "../events_page/events_page";
import { FeaturedEvents } from "../featured_events/featured_events";
import { FooterCinema } from "../footer_cinema/footer_cinema";
import { InHousePage } from "../in_house_page/in_house_page";
import { InquiriesFooter } from "../inquiries_footer/inquiries_footer";
import { MansmithNavbar } from "../navbar/navbar";
import { PartnersShowcase } from "../partners_showcase/partners_showcase";
import { PracticeEvents } from "../practice_events/practice_events";
import { PrivacyPolicyPage } from "../privacy_policy_page/privacy_policy_page";
import { PublicationsShowcase } from "../publications_showcase/publications_showcase";
import { Testimonials3D } from "../testimonials_3d/testimonials_3d";
import { TrainingGroup } from "../training_group/training_group";

export class MansmithShowcaseApp extends Component {
    static template = "mansmith_3d_showcase.ShowcaseApp";
    static props = {};
    static components = {
        MansmithNavbar,
        AboutPage,
        AwardsPage,
        BooksPage,
        ConferencesPage,
        EventsPage,
        InHousePage,
        PrivacyPolicyPage,
        FeaturedEvents,
        Testimonials3D,
        ConferencesAwards,
        Courses3D,
        PracticeEvents,
        TrainingGroup,
        PublicationsShowcase,
        PartnersShowcase,
        InquiriesFooter,
        FooterCinema,
        DrawersAndModals,
    };

    setup() {
        this.store = useState(mansmithStore);
    }

    get shellClass() {
        return this.store.theme === "light"
            ? "o_mansmith_showcase_root ms-app-shell is-light-mode"
            : "o_mansmith_showcase_root ms-app-shell is-dark-mode";
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.ShowcaseApp", MansmithShowcaseApp);
