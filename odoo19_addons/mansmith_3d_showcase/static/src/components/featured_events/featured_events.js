/** @odoo-module **/

import { Component, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { FEATURED_EVENTS, formatPhp } from "../../data/mansmith_catalog";
import { mansmithStore } from "../../services/mansmith_store_service";

const CUSTOM_BANNERS_STORAGE_KEY = "mansmith_custom_banners_v1";

function loadStoredBanners() {
    try {
        const raw = window.localStorage.getItem(CUSTOM_BANNERS_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
}

function persistStoredBanners(banners) {
    try {
        window.localStorage.setItem(
            CUSTOM_BANNERS_STORAGE_KEY,
            JSON.stringify(banners)
        );
    } catch {
        // Ignore quota errors; custom banner stays active in session state
    }
}

function formatAspectRatio(width, height) {
    if (!width || !height) return "";
    const ratio = width / height;
    const presets = [
        [21 / 9, "21:9"],
        [16 / 9, "16:9"],
        [16 / 10, "16:10"],
        [3 / 2, "3:2"],
        [4 / 3, "4:3"],
        [1, "1:1"],
        [4 / 5, "4:5"],
        [3 / 4, "3:4"],
        [9 / 16, "9:16"],
    ];
    for (const [target, label] of presets) {
        if (Math.abs(ratio - target) <= 0.06) {
            return label;
        }
    }
    return ratio >= 1 ? `${ratio.toFixed(1)}:1` : `1:${(1 / ratio).toFixed(1)}`;
}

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
            customBanners: loadStoredBanners(),
            fitModeById: {},
            mediaMetaById: {},
            failedImages: {},
            isDraggingBanner: false,
            uploadFeedback: "",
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

    get activeImageSrc() {
        return (
            this.state.customBanners[this.activeEvent.id] ||
            this.activeEvent.image
        );
    }

    get hasCustomBanner() {
        return Boolean(this.state.customBanners[this.activeEvent.id]);
    }

    get isDefaultPoster() {
        return (
            !this.hasCustomBanner &&
            this.activeEvent.id === "prosperity-forum-2026"
        );
    }

    get activeMediaMeta() {
        return this.state.mediaMetaById[this.activeEvent.id] || null;
    }

    get isBannerFitMode() {
        const explicit = this.state.fitModeById[this.activeEvent.id];
        if (explicit === "fit") return true;
        if (explicit === "fill") return false;
        if (this.hasCustomBanner || this.isDefaultPoster) return true;
        return this.activeMediaMeta?.orientation === "portrait";
    }

    get isPosterGraphic() {
        return this.isBannerFitMode;
    }

    get hasImageError() {
        return Boolean(this.state.failedImages[this.activeEvent.id]);
    }

    get mediaFigureClass() {
        const classes = ["ms-featured-media"];
        classes.push(this.isBannerFitMode ? "is-fit" : "is-fill");
        if (this.activeMediaMeta?.orientation) {
            classes.push(`is-${this.activeMediaMeta.orientation}`);
        }
        if (this.hasCustomBanner) classes.push("is-custom");
        if (this.state.isDraggingBanner) classes.push("is-dragging");
        if (this.hasImageError) classes.push("is-fallback");
        return classes.join(" ");
    }

    get mediaImageClass() {
        return this.isBannerFitMode
            ? "ms-featured-img is-fit-img"
            : "ms-featured-img is-fill-img";
    }

    get activeBannerKey() {
        return `${this.activeEvent.id}:${this.hasCustomBanner ? "custom" : "default"}:${this.activeImageSrc.length}`;
    }

    get captionMetaLabel() {
        if (this.activeMediaMeta?.ratioLabel) {
            return `${this.activeMediaMeta.ratioLabel} · ${this.activeEvent.formatLabel}`;
        }
        return this.activeEvent.formatLabel;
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

    getEventImage(ev) {
        return this.state.customBanners[ev.id] || ev.image;
    }

    hasEventCustomBanner(ev) {
        return Boolean(this.state.customBanners[ev.id]);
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
        this.state.uploadFeedback = "";
    }

    onNext() {
        this.state.activeIndex = (this.state.activeIndex + 1) % this.events.length;
        this.state.uploadFeedback = "";
    }

    onSelectSlide(idx) {
        this.state.activeIndex = idx;
        this.state.uploadFeedback = "";
    }

    onBannerDragOver(ev) {
        ev.preventDefault();
        if (!this.state.isDraggingBanner) {
            this.state.isDraggingBanner = true;
        }
    }

    onBannerDragLeave(ev) {
        if (!ev.currentTarget?.contains(ev.relatedTarget)) {
            this.state.isDraggingBanner = false;
        }
    }

    onBannerDrop(ev) {
        ev.preventDefault();
        this.state.isDraggingBanner = false;
        const file = ev.dataTransfer?.files?.[0];
        if (file) {
            this.applyBannerFile(file);
        }
    }

    applyBannerFile(file) {
        if (!file.type || !file.type.startsWith("image/")) {
            this.state.uploadFeedback = "Please choose a PNG, JPG, or WebP image file.";
            return;
        }
        const targetId = this.activeEvent.id;
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = typeof reader.result === "string" ? reader.result : "";
            if (!dataUrl) {
                this.state.uploadFeedback = "Unable to read the selected image file.";
                return;
            }
            const nextBanners = {
                ...this.state.customBanners,
                [targetId]: dataUrl,
            };
            this.state.customBanners = nextBanners;
            this.state.failedImages = {
                ...this.state.failedImages,
                [targetId]: false,
            };
            this.state.fitModeById = {
                ...this.state.fitModeById,
                [targetId]: "fit",
            };
            this.state.uploadFeedback = "";
            persistStoredBanners(nextBanners);
        };
        reader.onerror = () => {
            this.state.uploadFeedback = "Could not load that image file.";
        };
        reader.readAsDataURL(file);
    }

    onToggleFitMode() {
        const id = this.activeEvent.id;
        this.state.fitModeById = {
            ...this.state.fitModeById,
            [id]: this.isBannerFitMode ? "fill" : "fit",
        };
    }

    onResetBanner() {
        const id = this.activeEvent.id;
        const nextBanners = { ...this.state.customBanners };
        delete nextBanners[id];
        this.state.customBanners = nextBanners;

        const nextFit = { ...this.state.fitModeById };
        delete nextFit[id];
        this.state.fitModeById = nextFit;

        this.state.failedImages = {
            ...this.state.failedImages,
            [id]: false,
        };
        this.state.uploadFeedback = "";
        persistStoredBanners(nextBanners);
    }

    onImageLoad(ev) {
        const img = ev.target;
        if (!img?.naturalWidth || !img?.naturalHeight) return;
        const id = this.activeEvent.id;
        const width = img.naturalWidth;
        const height = img.naturalHeight;
        const ratio = width / height;
        let orientation = "landscape";
        if (ratio < 0.92) {
            orientation = "portrait";
        } else if (ratio <= 1.15) {
            orientation = "square";
        }
        this.state.mediaMetaById = {
            ...this.state.mediaMetaById,
            [id]: {
                width,
                height,
                ratioLabel: formatAspectRatio(width, height),
                orientation,
            },
        };
    }

    onImageError() {
        const id = this.activeEvent && this.activeEvent.id;
        if (!id || this.state.failedImages[id]) return;
        this.state.failedImages = {
            ...this.state.failedImages,
            [id]: true,
        };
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
