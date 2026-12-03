/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import {
    ASSET_URLS,
    formatPhp,
    PRACTICE_TRACKS,
    SEMINAR_PROGRAMS,
} from "../../data/mansmith_catalog";
import { mansmithStore } from "../../services/mansmith_store_service";

const UPCOMING_EVENT_IDS = [
    "prog-prosperity-forum",
    "prog-b2b-account-growth",
    "prog-brand-architecture",
];

const SPOTLIGHT_MEDIA = {
    "prog-prosperity-forum": {
        image: ASSET_URLS.prosperityForum,
        imageAlt: "2026 Mansmith Prosperity Forum featuring Chiqui Escareal-Go and Josiah Go",
        isPoster: true,
        month: "DEC",
        day: "02",
    },
    "prog-b2b-account-growth": {
        image: ASSET_URLS.trackSales,
        imageAlt: "Executives analyzing B2B key account growth metrics around a walnut table",
        isPoster: false,
        month: "NOV",
        day: "12–13",
    },
    "prog-brand-architecture": {
        image: ASSET_URLS.trackMarketing,
        imageAlt: "Dark obsidian prisms and brushed gold architectural brand architecture display",
        isPoster: false,
        month: "NOV",
        day: "24",
    },
};

export class PracticeEvents extends Component {
    static template = "mansmith_3d_showcase.PracticeEvents";
    static props = {};

    setup() {
        this.store = useState(mansmithStore);
        this.tracks = PRACTICE_TRACKS;
        this.upcomingEvents = UPCOMING_EVENT_IDS.map((id) =>
            SEMINAR_PROGRAMS.find((p) => p.id === id)
        ).filter(Boolean);

        this.state = useState({
            selectedTrackId: null,
            activeEventId: UPCOMING_EVENT_IDS[0],
            failedImages: {},
        });
    }

    get selectedTrack() {
        if (!this.state.selectedTrackId) return null;
        return this.tracks.find((t) => t.id === this.state.selectedTrackId) || null;
    }

    get activeIndex() {
        const idx = this.upcomingEvents.findIndex((p) => p.id === this.state.activeEventId);
        return idx >= 0 ? idx : 0;
    }

    get spotlightEvent() {
        return this.upcomingEvents[this.activeIndex] || this.upcomingEvents[0];
    }

    get queuedEvents() {
        return this.upcomingEvents.filter((p) => p.id !== this.spotlightEvent.id);
    }

    get spotlightMedia() {
        return (
            SPOTLIGHT_MEDIA[this.spotlightEvent.id] ||
            SPOTLIGHT_MEDIA["prog-prosperity-forum"]
        );
    }

    get spotlightCounterLabel() {
        return `0${this.activeIndex + 1} / 0${this.upcomingEvents.length}`;
    }

    get spotlightModuleNames() {
        return this.spotlightEvent.modules.map((m) => m.title).join(" · ");
    }

    getMediaFor(programId) {
        return SPOTLIGHT_MEDIA[programId] || SPOTLIGHT_MEDIA["prog-b2b-account-growth"];
    }

    formatPrice(amount) {
        return formatPhp(amount);
    }

    getQty(programId) {
        return this.store.cartQuantities[programId] || 0;
    }

    onToggleTrack(trackId) {
        this.state.selectedTrackId =
            this.state.selectedTrackId === trackId ? null : trackId;
    }

    onCloseTrack() {
        this.state.selectedTrackId = null;
    }

    onCycleSpotlight(direction) {
        const len = this.upcomingEvents.length;
        if (!len) return;
        const nextIdx = (this.activeIndex + direction + len) % len;
        this.state.activeEventId = this.upcomingEvents[nextIdx].id;
    }

    onSelectEvent(eventId) {
        this.state.activeEventId = eventId;
    }

    onImageError(key) {
        this.state.failedImages[key] = true;
    }

    onViewOutline(programId) {
        this.store.openOutline(programId);
    }

    onAddProgram(program) {
        this.store.addProgram(program);
    }

    onInquireTrack(trackTitle) {
        this.store.jumpToInquiry(`Practice Track Inquiry: ${trackTitle}`);
    }

    onSeeAllEvents() {
        this.store.searchOpen = true;
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.PracticeEvents", PracticeEvents);
