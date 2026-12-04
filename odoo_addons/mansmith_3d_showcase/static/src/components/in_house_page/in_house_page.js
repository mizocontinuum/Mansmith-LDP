/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { IN_HOUSE_INTRO, IN_HOUSE_MODULES } from "../../data/mansmith_catalog";
import { mansmithStore } from "../../services/mansmith_store_service";

const ENGAGEMENT_STEPS = [
    {
        index: "01",
        title: "Needs & Market Diagnostic",
        detail: "Pre-session alignment around your team's territory gaps, commercial KPIs, and industry cycle.",
    },
    {
        index: "02",
        title: "Custom Framework Design",
        detail: "Calibrating case exercises, call procedures, and coaching rubrics specifically for your sales force.",
    },
    {
        index: "03",
        title: "Local & Overseas Delivery",
        detail: "Facilitated on-site or live virtual for private corporations and public-sector organizations.",
    },
];

export class InHousePage extends Component {
    static template = "mansmith_3d_showcase.InHousePage";
    static props = {};

    setup() {
        this.store = useState(mansmithStore);
        this.intro = IN_HOUSE_INTRO;
        this.engagementSteps = ENGAGEMENT_STEPS;
    }

    get modules() {
        const list = this.store.inHouseCatalog;
        const source = Array.isArray(list) && list.length > 0 ? list : IN_HOUSE_MODULES;
        return source.map((mod, idx) => ({
            ...mod,
            index: mod.index || String(idx + 1).padStart(2, "0"),
            isFeaturedCurriculum: (mod.bullets || []).length >= 3,
            cardClass:
                (mod.bullets || []).length >= 3
                    ? "ms-ih-card is-featured"
                    : "ms-ih-card",
            metaLine: [mod.pillarTag, mod.deliveryFormat || "On-Site or Live Virtual"]
                .filter(Boolean)
                .join(" · "),
        }));
    }

    get gridClass() {
        return this.modules.length === 3
            ? "ms-ih-bento is-triad"
            : "ms-ih-bento";
    }

    get mailtoHref() {
        return `mailto:${this.intro.email}?subject=${encodeURIComponent(
            "In-House Training Program Inquiry"
        )}`;
    }

    formatStepIndex(idx) {
        return String(idx + 1).padStart(2, "0");
    }

    onBackHome() {
        this.store.openPage("home", "top");
    }

    onInquireInHouse(topic = "Custom In-House Training Program") {
        this.store.jumpToInquiry(topic);
    }

    onInquireModule(mod) {
        this.store.jumpToInquiry(`In-House Training: ${mod.name}`);
    }

    onOpenStrategyOutline() {
        this.store.openOutline("prog-inhouse-strategy");
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.InHousePage", InHousePage);
