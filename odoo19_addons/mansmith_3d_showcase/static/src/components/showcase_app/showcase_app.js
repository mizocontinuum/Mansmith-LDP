/** @odoo-module **/

import { Component } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { ConferencesAwards } from "../conferences_awards/conferences_awards";
import { Courses3D } from "../courses_3d/courses_3d";
import { DrawersAndModals } from "../drawers_modals/drawers_modals";
import { FeaturedEvents } from "../featured_events/featured_events";
import { InquiriesFooter } from "../inquiries_footer/inquiries_footer";
import { MansmithNavbar } from "../navbar/navbar";
import { PartnersShowcase } from "../partners_showcase/partners_showcase";
import { PracticeEvents } from "../practice_events/practice_events";
import { PublicationsShowcase } from "../publications_showcase/publications_showcase";
import { Testimonials3D } from "../testimonials_3d/testimonials_3d";
import { TrainingGroup } from "../training_group/training_group";

export class MansmithShowcaseApp extends Component {
    static template = "mansmith_3d_showcase.ShowcaseApp";
    static props = {};
    static components = {
        MansmithNavbar,
        FeaturedEvents,
        Testimonials3D,
        ConferencesAwards,
        Courses3D,
        PracticeEvents,
        TrainingGroup,
        PublicationsShowcase,
        PartnersShowcase,
        InquiriesFooter,
        DrawersAndModals,
    };
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.ShowcaseApp", MansmithShowcaseApp);
