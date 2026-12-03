/** @odoo-module **/

import { Component, onMounted, onWillUnmount, useRef, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { ASSET_URLS } from "../../data/mansmith_catalog";
import { mansmithStore } from "../../services/mansmith_store_service";

const SOCIAL_CHANNELS = [
    { label: "Facebook", handle: "@mansmithandfielders" },
    { label: "LinkedIn", handle: "Mansmith and Fielders, Inc." },
    { label: "Instagram", handle: "@mansmith.ph" },
];

export class MansmithNavbar extends Component {
    static template = "mansmith_3d_showcase.Navbar";
    static props = {};

    setup() {
        this.headerRef = useRef("headerRoot");
        this.store = useState(mansmithStore);
        this.logoUrl = ASSET_URLS.logo;
        this.socialChannels = SOCIAL_CHANNELS;

        this.state = useState({
            bannerVisible: true,
            activeNav: "home",
            mobileMenuOpen: false,
            socialPopoverOpen: false,
            copiedHandle: null,
        });

        this.navItems = [
            { key: "home", label: "Home", targetId: "top" },
            { key: "about", label: "About Us", targetId: "inquiries" },
            { key: "conferences", label: "Conferences", targetId: "conferences" },
            { key: "awards", label: "Awards", targetId: "awards" },
            { key: "training", label: "Training Group", targetId: "training-group" },
        ];

        this._manualNavLockUntil = 0;
        this._observer = null;

        this._onKeyDown = (e) => {
            if (e.key === "Escape") {
                this.state.mobileMenuOpen = false;
                this.state.socialPopoverOpen = false;
            }
        };

        this._onDocMouseDown = (e) => {
            const hdr = this.headerRef.el;
            if (hdr && !hdr.contains(e.target)) {
                this.state.mobileMenuOpen = false;
                this.state.socialPopoverOpen = false;
            }
        };

        onMounted(() => {
            document.addEventListener("keydown", this._onKeyDown);
            document.addEventListener("mousedown", this._onDocMouseDown);

            const sectionToNav = {
                top: "home",
                conferences: "conferences",
                awards: "awards",
                "training-group": "training",
                inquiries: "about",
            };

            this._observer = new IntersectionObserver(
                (entries) => {
                    if (Date.now() < this._manualNavLockUntil) return;
                    for (const entry of entries) {
                        if (entry.isIntersecting) {
                            const key = sectionToNav[entry.target.id];
                            if (key) {
                                this.state.activeNav = key;
                                break;
                            }
                        }
                    }
                },
                { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
            );

            for (const id of Object.keys(sectionToNav)) {
                const el = document.getElementById(id);
                if (el) this._observer.observe(el);
            }
        });

        onWillUnmount(() => {
            document.removeEventListener("keydown", this._onKeyDown);
            document.removeEventListener("mousedown", this._onDocMouseDown);
            this._observer?.disconnect();
        });
    }

    get memberFirstName() {
        if (!this.store.isSignedIn || !this.store.memberName) return "Sign in";
        return this.store.memberName.split(" ")[0] || "Member";
    }

    navigateTo(key, sectionId) {
        this._manualNavLockUntil = Date.now() + 800;
        this.state.activeNav = key;
        this.state.mobileMenuOpen = false;
        this.state.socialPopoverOpen = false;
        this.store.scrollToSection(sectionId);
    }

    onToggleSocial() {
        this.state.socialPopoverOpen = !this.state.socialPopoverOpen;
    }

    onToggleMobileMenu() {
        this.state.mobileMenuOpen = !this.state.mobileMenuOpen;
    }

    async onCopyHandle(handle) {
        try {
            await navigator.clipboard?.writeText(handle);
        } catch {
            // Clipboard fallback handled visually
        }
        this.state.copiedHandle = handle;
        window.setTimeout(() => {
            this.state.copiedHandle = null;
        }, 1800);
    }

    onOpenSearch() {
        this.store.searchOpen = true;
    }

    onOpenCart() {
        this.store.cartOpen = true;
    }

    onOpenAccount() {
        this.store.accountOpen = true;
    }

    onOpenPrivacy() {
        this.state.mobileMenuOpen = false;
        this.store.privacyOpen = true;
    }

    onDismissBanner() {
        this.state.bannerVisible = false;
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.Navbar", MansmithNavbar);
