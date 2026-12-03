/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import {
    PARTNERS_CATALOG,
    PARTNERS_IMAGE_URL,
    PARTNERS_SPRITE_SIZE,
    PARTNER_TIERS,
} from "../../data/mansmith_catalog";
import { mansmithStore } from "../../services/mansmith_store_service";

const FILTER_OPTIONS = [
    { id: "all", label: "All Partners" },
    { id: "platinum", label: "Yearlong Platinum" },
    { id: "institutional", label: "Institutional" },
    { id: "media", label: "Print Media" },
];

export class PartnersShowcase extends Component {
    static template = "mansmith_3d_showcase.PartnersShowcase";
    static props = {
        inquiryUrl: { type: String, optional: true },
    };

    setup() {
        this.store = useState(mansmithStore);
        this.partnersImageUrl = PARTNERS_IMAGE_URL;
        this.tiers = PARTNER_TIERS;
        this.partners = PARTNERS_CATALOG;
        this.filterOptions = FILTER_OPTIONS;

        this.state = useState({
            activeTier: "all",
            selectedPartnerId: PARTNERS_CATALOG[0].id,
            imageFailed: false,
        });
    }

    get visibleTiers() {
        if (this.state.activeTier === "all") {
            return this.tiers;
        }
        return this.tiers.filter((t) => t.id === this.state.activeTier);
    }

    get platinumPartners() {
        return this.partners.filter((p) => p.tierId === "platinum");
    }

    get institutionalPartners() {
        return this.partners.filter((p) => p.tierId === "institutional");
    }

    get mediaPartners() {
        return this.partners.filter((p) => p.tierId === "media");
    }

    get activePartner() {
        return (
            this.partners.find((p) => p.id === this.state.selectedPartnerId) ||
            this.partners[0]
        );
    }

    get showAllTiers() {
        return this.state.activeTier === "all";
    }

    get singleTierMeta() {
        return this.tiers.find((t) => t.id === this.state.activeTier) || this.tiers[0];
    }

    get singleTierPartners() {
        return this.partners.filter((p) => p.tierId === this.state.activeTier);
    }

    getFilterLabel(option) {
        if (option.id === "all") {
            return `${option.label} (${this.partners.length})`;
        }
        const count = this.partners.filter((p) => p.tierId === option.id).length;
        return `${option.label} (${count})`;
    }

    getCropFrameStyle(partner) {
        const { w, h } = partner.crop;
        const boxW = partner.boxWidth || 160;
        return `width: ${boxW}px; aspect-ratio: ${w} / ${h};`;
    }

    getSpriteImgStyle(partner) {
        const { x, y, w, h } = partner.crop;
        const widthPct = ((PARTNERS_SPRITE_SIZE.width / w) * 100).toFixed(4);
        const heightPct = ((PARTNERS_SPRITE_SIZE.height / h) * 100).toFixed(4);
        const leftPct = (-(x / w) * 100).toFixed(4);
        const topPct = (-(y / h) * 100).toFixed(4);
        return `width: ${widthPct}%; height: ${heightPct}%; left: ${leftPct}%; top: ${topPct}%;`;
    }

    onSelectFilter(tierId) {
        this.state.activeTier = tierId;
        if (tierId !== "all") {
            const firstMatch = this.partners.find((p) => p.tierId === tierId);
            if (firstMatch && this.activePartner.tierId !== tierId) {
                this.state.selectedPartnerId = firstMatch.id;
            }
        }
    }

    onSelectPartner(partner) {
        this.state.selectedPartnerId = partner.id;
    }

    onImageError() {
        this.state.imageFailed = true;
    }

    onPartnerInquiryClick(topic) {
        const inquiriesEl = document.getElementById("inquiries");
        if (inquiriesEl) {
            this.store.jumpToInquiry(topic || "Corporate Partnership & Sponsorship");
        } else if (this.props.inquiryUrl) {
            window.location.assign(this.props.inquiryUrl);
        }
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.PartnersShowcase", PartnersShowcase);
