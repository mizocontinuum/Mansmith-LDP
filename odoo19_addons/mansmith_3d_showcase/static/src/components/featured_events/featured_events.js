/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { FEATURED_EVENTS, formatPhp } from "../../data/mansmith_catalog";
import { mansmithStore } from "../../services/mansmith_store_service";

function getRelativeTiming(eventDateISO, fallbackDate) {
    if (!eventDateISO) return fallbackDate;
    const [year, month, day] = eventDateISO.split("-").map(Number);
    const target = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Tomorrow";
    if (diffDays > 1) return `In ${diffDays} days`;
    return fallbackDate;
}

export class FeaturedEvents extends Component {
    static template = "mansmith_3d_showcase.FeaturedEvents";
    static props = {};

    setup() {
        this.store = useState(mansmithStore);
        this.events = FEATURED_EVENTS;
        this.state = useState({
            activeIndex: 0,
        });
    }

    get activeEvent() {
        return this.events[this.state.activeIndex] || this.events[0];
    }

    get timingLabel() {
        return getRelativeTiming(
            this.activeEvent.eventDateISO,
            this.activeEvent.dateLabel
        );
    }

    get isPosterGraphic() {
        return this.activeEvent.id === "prosperity-forum-2026";
    }

    get qtyInBag() {
        return this.store.cartQuantities[this.activeEvent.programId] || 0;
    }

    get counterLabel() {
        return `${String(this.state.activeIndex + 1).padStart(2, "0")} / ${String(
            this.events.length
        ).padStart(2, "0")}`;
    }

    get reserveButtonLabel() {
        const fee = formatPhp(this.activeEvent.pricePhp);
        return this.qtyInBag > 0
            ? `Add Seat (${this.qtyInBag}) · ${fee}`
            : `Reserve Seat · ${fee}`;
    }

    getInitials(name) {
        return name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => (part[0] ? part[0].toUpperCase() : ""))
            .join("");
    }

    formatSlideIndex(idx) {
        return String(idx + 1).padStart(2, "0");
    }

    jumpTo(sectionId) {
        this.store.scrollToSection(sectionId);
    }

    onPrev() {
        const len = this.events.length;
        this.state.activeIndex = (this.state.activeIndex - 1 + len) % len;
    }

    onNext() {
        this.state.activeIndex = (this.state.activeIndex + 1) % this.events.length;
    }

    onSelectSlide(idx) {
        this.state.activeIndex = idx;
    }

    onReserveSeat() {
        this.store.reserveFeaturedEvent(this.activeEvent);
    }

    onViewOutline() {
        this.store.openOutline(this.activeEvent.programId);
    }

    onDownloadIcs() {
        const ev = this.activeEvent;
        if (!ev.icsStartUTC || !ev.icsEndUTC) return;
        const icsContent = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Mansmith and Fielders Inc.//Executive Events//EN",
            "BEGIN:VEVENT",
            `UID:${ev.id}@mansmith.net`,
            "DTSTAMP:20261101T000000Z",
            `DTSTART:${ev.icsStartUTC}`,
            `DTEND:${ev.icsEndUTC}`,
            `SUMMARY:${ev.title}`,
            `DESCRIPTION:${ev.subtitle} — ${ev.topics.join(", ")}`,
            `LOCATION:${ev.formatLabel}`,
            "END:VEVENT",
            "END:VCALENDAR",
        ].join("\r\n");

        const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${ev.id}.ics`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.FeaturedEvents", FeaturedEvents);
