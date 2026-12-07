/** @odoo-module **/

import { Component, useEffect, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { mansmithStore } from "../../services/mansmith_store_service";
import { FooterCinema } from "../footer_cinema/footer_cinema";

const TOPIC_PRESETS = [
    "2026 Mansmith Prosperity Forum",
    "In-House Seminar",
    "Continuum Academy Inc.",
    "Day 8 Business Academy",
    "Coach Institute",
    "Corporate Partnership & Sponsorship",
];

const CONTACT_CHANNELS = [
    { label: "0917 627 1888", tag: "Globe", href: "tel:+639176271888", kind: "phone" },
    { label: "0918 811 6888", tag: "Smart", href: "tel:+639188116888", kind: "phone" },
    { label: "0917-627-1880", tag: "Program Desk", href: "tel:+639176271880", kind: "phone" },
    { label: "info@mansmith.net", tag: "Email", href: "mailto:info@mansmith.net", kind: "email" },
];

export class InquiriesFooter extends Component {
    static template = "mansmith_v2.InquiriesFooter";
    static props = {};
    static components = { FooterCinema };

    setup() {
        this.store = useState(mansmithStore);
        this.topicPresets = TOPIC_PRESETS;
        this.contactChannels = CONTACT_CHANNELS;

        this.state = useState({
            name: "",
            organization: "",
            email: "",
            phone: "",
            topic: this.store.inquiryTopic || TOPIC_PRESETS[0],
            message: "",
            error: "",
            submitting: false,
            submitted: false,
        });

        useEffect(
            () => {
                if (this.store.inquiryTopic) {
                    this.state.topic = this.store.inquiryTopic;
                }
                if (this.store.inquiryRequestSeq > 0 || this.store.inquiryTopic !== this.state.topic) {
                    this.state.submitted = false;
                    this.state.error = "";
                }
            },
            () => [this.store.inquiryTopic, this.store.inquiryRequestSeq]
        );
    }

    onSelectPreset(preset) {
        this.state.topic = preset;
        this.store.inquiryTopic = preset;
    }

    async onSubmit() {
        const trimmedEmail = this.state.email.trim();
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

        if (!this.state.name.trim()) {
            this.state.error = "Please enter your full name.";
            return;
        }
        if (!emailValid) {
            this.state.error = "Please enter a valid work email address.";
            return;
        }
        if (!this.state.message.trim()) {
            this.state.error = "Please share a brief note about your inquiry.";
            return;
        }

        this.state.error = "";
        this.state.submitting = true;

        const res = await this.store.submitInquiry({
            name: this.state.name.trim(),
            organization: this.state.organization.trim(),
            email: trimmedEmail,
            phone: this.state.phone.trim(),
            topic: this.state.topic.trim() || TOPIC_PRESETS[0],
            message: this.state.message.trim(),
        });

        this.state.submitting = false;
        if (res && res.ok) {
            this.state.submitted = true;
        } else {
            this.state.error = (res && res.error) || "Unable to submit inquiry.";
        }
    }

    onResetInquiry() {
        this.state.submitted = false;
        this.state.message = "";
    }

    onOpenPrivacy() {
        this.store.privacyOpen = true;
    }
}

registry
    .category("public_components")
    .add("mansmith_v2.InquiriesFooter", InquiriesFooter);
