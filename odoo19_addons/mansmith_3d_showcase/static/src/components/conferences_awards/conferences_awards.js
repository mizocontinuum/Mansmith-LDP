/** @odoo-module **/

import { Component, onMounted, onWillUnmount, useRef, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { AWARD_PROGRAMS, CONFERENCES_CATALOG } from "../../data/mansmith_catalog";
import { mansmithStore } from "../../services/mansmith_store_service";

const CONF_TRACKS = [
    "All",
    "Executive & Innovation",
    "Commercial & Brand",
    "MSME & Youth",
];

const AWARD_TRACKS = [
    "All",
    "Innovation & Sales",
    "Marketing & Mentorship",
    "Entrepreneurship",
];

export class ConferencesAwards extends Component {
    static template = "mansmith_3d_showcase.ConferencesAwards";
    static props = {};

    setup() {
        this.store = useState(mansmithStore);
        this.confTrackRef = useRef("confTrack");
        this.awardTrackRef = useRef("awardTrack");

        this.confTracks = CONF_TRACKS;
        this.awardTracks = AWARD_TRACKS;
        this.allConferences = CONFERENCES_CATALOG;
        this.allAwards = AWARD_PROGRAMS;

        this.state = useState({
            confTrack: "All",
            confScrollProgress: 0,
            confCanLeft: false,
            confCanRight: true,
            confDragging: false,
            confVisibleIndex: 1,

            awardTrack: "All",
            awardScrollProgress: 0,
            awardCanLeft: false,
            awardCanRight: true,
            awardDragging: false,
            awardVisibleIndex: 1,
        });

        this._confDrag = { active: false, startX: 0, startScrollLeft: 0, moved: 0 };
        this._awardDrag = { active: false, startX: 0, startScrollLeft: 0, moved: 0 };

        this._onResizeBound = () => {
            this.syncConfMetrics();
            this.syncAwardMetrics();
        };

        onMounted(() => {
            window.addEventListener("resize", this._onResizeBound, { passive: true });
            window.requestAnimationFrame(() => {
                this.syncConfMetrics();
                this.syncAwardMetrics();
            });
        });

        onWillUnmount(() => {
            window.removeEventListener("resize", this._onResizeBound);
        });
    }

    get filteredConferences() {
        if (this.state.confTrack === "All") return this.allConferences;
        return this.allConferences.filter((c) => c.track === this.state.confTrack);
    }

    get filteredAwards() {
        if (this.state.awardTrack === "All") return this.allAwards;
        return this.allAwards.filter((a) => a.track === this.state.awardTrack);
    }

    get confFocusLabel() {
        return `Focus ${String(this.state.confVisibleIndex).padStart(2, "0")} / ${String(
            this.filteredConferences.length
        ).padStart(2, "0")}`;
    }

    get awardFocusLabel() {
        return `Focus ${String(this.state.awardVisibleIndex).padStart(2, "0")} / ${String(
            this.filteredAwards.length
        ).padStart(2, "0")}`;
    }

    get confThumbStyle() {
        const len = Math.max(1, this.filteredConferences.length);
        const w = Math.max(22, Math.min(100, Math.round((4 / len) * 100)));
        const left = this.state.confScrollProgress * (100 - w);
        return `width:${w}%;left:${left}%;`;
    }

    get awardThumbStyle() {
        const len = Math.max(1, this.filteredAwards.length);
        const w = Math.max(28, Math.min(100, Math.round((4 / len) * 100)));
        const left = this.state.awardScrollProgress * (100 - w);
        return `width:${w}%;left:${left}%;`;
    }

    syncConfMetrics() {
        const el = this.confTrackRef.el;
        if (!el) return;
        const maxScroll = el.scrollWidth - el.clientWidth;
        if (maxScroll <= 2) {
            this.state.confScrollProgress = 1;
            this.state.confCanLeft = false;
            this.state.confCanRight = false;
            this.state.confVisibleIndex = 1;
            return;
        }
        const current = el.scrollLeft;
        const ratio = Math.min(1, Math.max(0, current / maxScroll));
        this.state.confScrollProgress = ratio;
        this.state.confCanLeft = current > 8;
        this.state.confCanRight = current < maxScroll - 8;
        const count = this.filteredConferences.length;
        this.state.confVisibleIndex = Math.min(
            count,
            Math.max(1, Math.round(ratio * Math.max(0, count - 1)) + 1)
        );
    }

    syncAwardMetrics() {
        const el = this.awardTrackRef.el;
        if (!el) return;
        const maxScroll = el.scrollWidth - el.clientWidth;
        if (maxScroll <= 2) {
            this.state.awardScrollProgress = 1;
            this.state.awardCanLeft = false;
            this.state.awardCanRight = false;
            this.state.awardVisibleIndex = 1;
            return;
        }
        const current = el.scrollLeft;
        const ratio = Math.min(1, Math.max(0, current / maxScroll));
        this.state.awardScrollProgress = ratio;
        this.state.awardCanLeft = current > 8;
        this.state.awardCanRight = current < maxScroll - 8;
        const count = this.filteredAwards.length;
        this.state.awardVisibleIndex = Math.min(
            count,
            Math.max(1, Math.round(ratio * Math.max(0, count - 1)) + 1)
        );
    }

    setConfTrack(track) {
        this.state.confTrack = track;
        const el = this.confTrackRef.el;
        if (el) el.scrollTo({ left: 0, behavior: "auto" });
        window.requestAnimationFrame(() => this.syncConfMetrics());
    }

    setAwardTrack(track) {
        this.state.awardTrack = track;
        const el = this.awardTrackRef.el;
        if (el) el.scrollTo({ left: 0, behavior: "auto" });
        window.requestAnimationFrame(() => this.syncAwardMetrics());
    }

    scrollConf(dir) {
        const el = this.confTrackRef.el;
        if (!el) return;
        const step = Math.max(300, Math.round(el.clientWidth * 0.72));
        el.scrollBy({ left: dir * step, behavior: "smooth" });
    }

    scrollAward(dir) {
        const el = this.awardTrackRef.el;
        if (!el) return;
        const step = Math.max(300, Math.round(el.clientWidth * 0.72));
        el.scrollBy({ left: dir * step, behavior: "smooth" });
    }

    onConfScrubClick(ev) {
        const el = this.confTrackRef.el;
        if (!el) return;
        const rect = ev.currentTarget.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / Math.max(rect.width, 1)));
        el.scrollTo({ left: ratio * (el.scrollWidth - el.clientWidth), behavior: "smooth" });
    }

    onAwardScrubClick(ev) {
        const el = this.awardTrackRef.el;
        if (!el) return;
        const rect = ev.currentTarget.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / Math.max(rect.width, 1)));
        el.scrollTo({ left: ratio * (el.scrollWidth - el.clientWidth), behavior: "smooth" });
    }

    onConfMouseDown(ev) {
        const el = this.confTrackRef.el;
        if (!el) return;
        this._confDrag = {
            active: true,
            startX: ev.clientX,
            startScrollLeft: el.scrollLeft,
            moved: 0,
        };
        this.state.confDragging = true;
    }

    onConfMouseMove(ev) {
        if (!this._confDrag.active || !this.confTrackRef.el) return;
        const dx = ev.clientX - this._confDrag.startX;
        this._confDrag.moved = Math.abs(dx);
        this.confTrackRef.el.scrollLeft = this._confDrag.startScrollLeft - dx;
    }

    onConfMouseStop() {
        this._confDrag.active = false;
        this.state.confDragging = false;
    }

    onAwardMouseDown(ev) {
        const el = this.awardTrackRef.el;
        if (!el) return;
        this._awardDrag = {
            active: true,
            startX: ev.clientX,
            startScrollLeft: el.scrollLeft,
            moved: 0,
        };
        this.state.awardDragging = true;
    }

    onAwardMouseMove(ev) {
        if (!this._awardDrag.active || !this.awardTrackRef.el) return;
        const dx = ev.clientX - this._awardDrag.startX;
        this._awardDrag.moved = Math.abs(dx);
        this.awardTrackRef.el.scrollLeft = this._awardDrag.startScrollLeft - dx;
    }

    onAwardMouseStop() {
        this._awardDrag.active = false;
        this.state.awardDragging = false;
    }

    onSelectConference(conf) {
        if (this._confDrag.moved > 8) {
            this._confDrag.moved = 0;
            return;
        }
        this.store.openConference(conf);
    }

    onSelectAward(award) {
        if (this._awardDrag.moved > 8) {
            this._awardDrag.moved = 0;
            return;
        }
        this.store.openAward(award);
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.ConferencesAwards", ConferencesAwards);
