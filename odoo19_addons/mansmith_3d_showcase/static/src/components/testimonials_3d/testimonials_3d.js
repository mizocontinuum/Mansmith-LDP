/** @odoo-module **/

import { Component, onMounted, onWillUnmount, useRef, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { TESTIMONIALS_DATA } from "../../data/mansmith_catalog";
import { mountTestimonials3DStage } from "../../stage3d/testimonials_rotunda_stage";

const CAMERA_PRESETS = [
    { id: "theater", label: "Stage" },
    { id: "elevated", label: "Elevated" },
    { id: "wide", label: "Wide" },
];

const QUICK_PATHWAYS = [
    { label: "Featured Events", hint: "Calendar Spotlight", href: "#featured-events" },
    { label: "Conferences", hint: "Annual Forums", href: "#conferences" },
    { label: "Awards", hint: "5 Recognition Tracks", href: "#awards" },
    { label: "Courses Offered", hint: "70+ Curricula", href: "#courses" },
    { label: "Practice Tracks", hint: "6 Disciplines", href: "#practice-events" },
    { label: "Training Group", hint: "5 Academies", href: "#training-group" },
];

export class Testimonials3D extends Component {
    static template = "mansmith_3d_showcase.Testimonials3D";
    static props = {
        showQuickDock: { type: Boolean, optional: true },
    };

    setup() {
        this.stageMountRef = useRef("stageMount");
        this.sectionRootRef = useRef("sectionRoot");

        this.reducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        this.state = useState({
            activeIndex: 0,
            cameraPreset: "theater",
            autoOrbit: false,
            webglAvailable: true,
            viewportTier: this._readViewportTier(),
            tiltRx: 0,
            tiltRy: 0,
            sheenX: 50,
            sheenY: 50,
        });

        this.testimonials = TESTIMONIALS_DATA;
        this.cameraPresets = CAMERA_PRESETS;
        this.quickPathways = QUICK_PATHWAYS;

        this._stageController = null;
        this._orbitTimer = null;
        this._dragStartX = null;
        this._isHovered = false;
        this._onResizeBound = () => {
            this.state.viewportTier = this._readViewportTier();
        };

        onMounted(() => {
            window.addEventListener("resize", this._onResizeBound, { passive: true });
            const mountEl = this.stageMountRef.el;
            if (mountEl) {
                this._stageController = mountTestimonials3DStage(mountEl, {
                    activeIndex: this.state.activeIndex,
                    count: this.testimonials.length,
                    cameraPreset: this.state.cameraPreset,
                    reducedMotion: this.reducedMotion,
                    onUnavailable: () => {
                        this.state.webglAvailable = false;
                    },
                });
            }
        });

        onWillUnmount(() => {
            window.removeEventListener("resize", this._onResizeBound);
            this._clearOrbitTimer();
            this._stageController?.destroy();
            this._stageController = null;
        });
    }

    get showQuickDock() {
        return this.props.showQuickDock !== false;
    }

    get counterLabel() {
        return `${String(this.state.activeIndex + 1).padStart(2, "0")} / ${String(
            this.testimonials.length
        ).padStart(2, "0")}`;
    }

    _readViewportTier() {
        if (typeof window === "undefined") return "lg";
        if (window.innerWidth >= 1024) return "lg";
        if (window.innerWidth >= 768) return "md";
        return "sm";
    }

    _syncOrbitTimer() {
        this._clearOrbitTimer();
        if (!this.state.autoOrbit || this._isHovered || this.reducedMotion) return;
        this._orbitTimer = window.setInterval(() => {
            this._setIndex((this.state.activeIndex + 1) % this.testimonials.length);
        }, 5200);
    }

    _clearOrbitTimer() {
        if (this._orbitTimer) {
            window.clearInterval(this._orbitTimer);
            this._orbitTimer = null;
        }
    }

    _setIndex(idx) {
        this.state.activeIndex = idx;
        this._stageController?.setActiveIndex(idx);
    }

    getRelativeOffset(idx) {
        const total = this.testimonials.length;
        let diff = idx - this.state.activeIndex;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        return diff;
    }

    getSlotClass(idx) {
        const rel = this.getRelativeOffset(idx);
        if (rel === 0) return "ms-carousel-card-slot is-active";
        if (rel === -1 || rel === 1) return "ms-carousel-card-slot is-wing";
        return "ms-carousel-card-slot is-back";
    }

    getSlotStyle(idx) {
        const rel = this.getRelativeOffset(idx);
        const isDesktop3D = this.state.viewportTier !== "sm";
        const wingOffset = this.state.viewportTier === "lg" ? "64%" : "50%";

        let x = "0%";
        let z = "72px";
        let ry = "0deg";
        let scale = 1;
        let opacity = 1;
        let zIndex = 30;

        if (!isDesktop3D) {
            if (rel !== 0) {
                x = rel === -1 ? "-22%" : rel === 1 ? "22%" : "0%";
                z = "-190px";
                ry = rel === -1 ? "24deg" : rel === 1 ? "-24deg" : "0deg";
                scale = 0.88;
                opacity = 0;
                zIndex = 10;
            }
        } else if (rel === -1) {
            x = `-${wingOffset}`;
            z = "-210px";
            ry = "34deg";
            scale = 0.78;
            opacity = 0.62;
            zIndex = 20;
        } else if (rel === 1) {
            x = wingOffset;
            z = "-210px";
            ry = "-34deg";
            scale = 0.78;
            opacity = 0.62;
            zIndex = 20;
        } else if (rel !== 0) {
            x = "0%";
            z = "-380px";
            ry = "0deg";
            scale = 0.62;
            opacity = 0.12;
            zIndex = 10;
        }

        return [
            `--ms-x:${x}`,
            `--ms-z:${z}`,
            `--ms-ry:${ry}`,
            `--ms-scale:${scale}`,
            `--ms-opacity:${opacity}`,
            `--ms-tilt-rx:${this.state.tiltRx}deg`,
            `--ms-tilt-ry:${this.state.tiltRy}deg`,
            `--ms-sheen-x:${this.state.sheenX}%`,
            `--ms-sheen-y:${this.state.sheenY}%`,
            `z-index:${zIndex}`,
        ].join(";");
    }

    onPrev() {
        this.state.autoOrbit = false;
        this._clearOrbitTimer();
        const total = this.testimonials.length;
        this._setIndex((this.state.activeIndex - 1 + total) % total);
    }

    onNext() {
        this.state.autoOrbit = false;
        this._clearOrbitTimer();
        this._setIndex((this.state.activeIndex + 1) % this.testimonials.length);
    }

    onSelectCard(idx) {
        this.state.autoOrbit = false;
        this._clearOrbitTimer();
        this._setIndex(idx);
    }

    onSelectPreset(presetId) {
        this.state.cameraPreset = presetId;
        this._stageController?.setCameraPreset(presetId);
    }

    onToggleAutoOrbit() {
        this.state.autoOrbit = !this.state.autoOrbit;
        this._syncOrbitTimer();
    }

    onMouseEnter() {
        this._isHovered = true;
        this._clearOrbitTimer();
    }

    onMouseMove(ev) {
        const root = this.sectionRootRef.el;
        if (!root) return;
        const rect = root.getBoundingClientRect();
        const nx = ((ev.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        const ny = ((ev.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
        this._stageController?.setPointer(nx, ny);
        if (this.reducedMotion) return;
        this.state.tiltRx = (-ny * 5.5).toFixed(2);
        this.state.tiltRy = (nx * 7.0).toFixed(2);
        this.state.sheenX = Math.round(50 + nx * 38);
        this.state.sheenY = Math.round(50 + ny * 38);
    }

    onMouseLeave() {
        this._isHovered = false;
        this._stageController?.setPointer(0, 0);
        this.state.tiltRx = 0;
        this.state.tiltRy = 0;
        this.state.sheenX = 50;
        this.state.sheenY = 50;
        this._syncOrbitTimer();
    }

    onStageKeyDown(ev) {
        if (ev.key === "ArrowLeft") {
            ev.preventDefault();
            this.onPrev();
        } else if (ev.key === "ArrowRight") {
            ev.preventDefault();
            this.onNext();
        }
    }

    onPointerDown(ev) {
        this._dragStartX = ev.clientX;
    }

    onPointerUp(ev) {
        if (this._dragStartX === null) return;
        const dx = ev.clientX - this._dragStartX;
        this._dragStartX = null;
        if (Math.abs(dx) > 48) {
            if (dx < 0) this.onNext();
            else this.onPrev();
        }
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.Testimonials3D", Testimonials3D);
