/** @odoo-module **/

import { Component, onMounted, onWillUnmount, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { mansmithStore } from "../../services/mansmith_store_service";
import { smoothScrollToElement } from "../../services/motion_utils";
import { MansmithNavbar } from "./navbar";
import { FooterCinema } from "./footer";
import { DrawersAndModals } from "./drawers_modals";
import { FeaturedEvents } from "../01_home/01_featured_events";
import { Testimonials3D } from "../01_home/02_testimonials";
import { ConferencesAwards } from "../01_home/03_conferences_awards";
import { Courses3D } from "../01_home/04_public_schedule_courses";
import { PracticeEvents } from "../01_home/05_practice_events";
import { TrainingGroup } from "../01_home/06_training_group";
import { PublicationsShowcase } from "../01_home/07_books_publications";
import { PartnersShowcase } from "../01_home/08_partners";
import { InquiriesFooter } from "../01_home/09_inquiries_footer";
import { AboutPage } from "../02_about_us/about_us";
import { WhoWeArePage } from "../02_about_us/who_we_are";
import { ConferencesPage } from "../03_conferences/conferences";
import { AwardsPage } from "../04_awards/awards";
import { EventsPage } from "../05_public_schedule/public_schedule";
import { InHousePage } from "../06_in_house/in_house";
import { BooksPage } from "../07_books/books";
import { PrivacyPolicyPage } from "../08_privacy_policy/privacy_policy";

export class MansmithShowcaseApp extends Component {
    static template = "mansmith_v2.ShowcaseApp";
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
        WhoWeArePage,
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
        this._onRouteSync = () => {
            this.store.syncFromLocationHash();
        };

        onMounted(() => {
            window.addEventListener("popstate", this._onRouteSync);
            window.addEventListener("hashchange", this._onRouteSync);
            const initialSectionId = this.store.initialSectionId;
            if (this.store.activePage === "home" && initialSectionId && initialSectionId !== "top") {
                this.store.initialSectionId = null;
                window.setTimeout(() => {
                    const el = document.getElementById(initialSectionId);
                    if (el) {
                        smoothScrollToElement(el, 74, 620);
                    }
                }, 60);
            }
        });

        onWillUnmount(() => {
            window.removeEventListener("popstate", this._onRouteSync);
            window.removeEventListener("hashchange", this._onRouteSync);
        });
    }

    get shellClass() {
        return this.store.theme === "light"
            ? "o_mansmith_showcase_root ms-app-shell is-light-mode"
            : "o_mansmith_showcase_root ms-app-shell is-dark-mode";
    }
}

registry
    .category("public_components")
    .add("mansmith_v2.ShowcaseApp", MansmithShowcaseApp);
