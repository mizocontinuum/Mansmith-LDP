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
        this.navbarRootRef = useRef("navbarRoot");
        this.topBandRef = useRef("topBandRef");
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
            isScrolled: false,
            isMobileStuck: false,
            navHeight: 62,
            mobileBandHeight: 64,
        });

        this.navItems = [
            { key: "home", label: "Home", targetId: "top" },
            { key: "about", label: "About Us", page: "about" },
            { key: "conferences", label: "Conferences", targetId: "conferences" },
            { key: "awards", label: "Awards", targetId: "awards" },
            { key: "public-schedule", label: "Public Schedule", targetId: "practice-events" },
            { key: "in-house", label: "In House", targetId: "training-group" },
            { key: "books", label: "Books", targetId: "publications", featured: true },
            { key: "articles", label: "Articles", targetId: "testimonials" },
            { key: "privacy", label: "Privacy Policy", action: "privacy" },
        ];

        this._manualNavLockUntil = 0;
        this._observer = null;
        this._resizeObserver = null;
        this._topBandHeight = 0;

        this._measureLayout = () => {
            const topEl = this.topBandRef.el;
            const hdrEl = this.headerRef.el;
            if (topEl && !this.state.isMobileStuck) {
                this._topBandHeight = topEl.offsetHeight || 0;
                if (window.innerWidth < 1024 && this._topBandHeight > 0) {
                    this.state.mobileBandHeight = this._topBandHeight;
                }
            }
            if (hdrEl && hdrEl.offsetHeight > 0) {
                this.state.navHeight = hdrEl.offsetHeight;
            }
        };

        this._updateScrollState = () => {
            const isDesktop = window.innerWidth >= 1024;
            const y = window.scrollY || window.pageYOffset || 0;
            if (isDesktop) {
                if (!this._topBandHeight && this.topBandRef.el) {
                    this._topBandHeight = this.topBandRef.el.offsetHeight || 0;
                }
                const threshold = Math.max(1, this._topBandHeight);
                this.state.isScrolled = y >= threshold;
                this.state.isMobileStuck = false;
            } else {
                this.state.isScrolled = false;
                this.state.isMobileStuck = y > 4;
            }

            if (this.store.activePage === "about") {
                this.store.activeNav = "about";
                return;
            }

            if (Date.now() >= this._manualNavLockUntil && y < 60) {
                this.store.activeNav = "home";
            }
        };

        this._onResize = () => {
            this._measureLayout();
            this._updateScrollState();
        };

        this._onKeyDown = (e) => {
            if (e.key === "Escape") {
                this.state.mobileMenuOpen = false;
                this.state.socialPopoverOpen = false;
            }
        };

        this._onDocMouseDown = (e) => {
            const root = this.navbarRootRef.el;
            if (root && !root.contains(e.target)) {
                this.state.mobileMenuOpen = false;
                this.state.socialPopoverOpen = false;
            }
        };

        onMounted(() => {
            document.addEventListener("keydown", this._onKeyDown);
            document.addEventListener("mousedown", this._onDocMouseDown);
            window.addEventListener("scroll", this._updateScrollState, { passive: true });
            window.addEventListener("resize", this._onResize, { passive: true });

            this._measureLayout();
            this._updateScrollState();

            if (typeof ResizeObserver !== "undefined") {
                this._resizeObserver = new ResizeObserver(() => {
                    this._measureLayout();
                    this._updateScrollState();
                });
                if (this.topBandRef.el) this._resizeObserver.observe(this.topBandRef.el);
                if (this.headerRef.el) this._resizeObserver.observe(this.headerRef.el);
            }

            const sectionToNav = {
                top: "home",
                testimonials: "articles",
                conferences: "conferences",
                awards: "awards",
                "practice-events": "public-schedule",
                "training-group": "in-house",
                publications: "books",
            };

            this._observeHomeSections = () => {
                this._observer?.disconnect();
                if (this.store.activePage !== "home") {
                    return;
                }
                this._observer = new IntersectionObserver(
                    (entries) => {
                        if (this.store.activePage !== "home") return;
                        if (Date.now() < this._manualNavLockUntil) return;
                        if ((window.scrollY || 0) < 60) {
                            this.store.activeNav = "home";
                            return;
                        }
                        for (const entry of entries) {
                            if (entry.isIntersecting) {
                                const key = sectionToNav[entry.target.id];
                                if (key) {
                                    this.store.activeNav = key;
                                    break;
                                }
                            }
                        }
                    },
                    { rootMargin: "-25% 0px -55% 0px", threshold: 0.01 }
                );

                for (const id of Object.keys(sectionToNav)) {
                    const el = document.getElementById(id);
                    if (el) this._observer.observe(el);
                }
            };

            this._observeHomeSections();
        });

        onWillUnmount(() => {
            document.removeEventListener("keydown", this._onKeyDown);
            document.removeEventListener("mousedown", this._onDocMouseDown);
            window.removeEventListener("scroll", this._updateScrollState);
            window.removeEventListener("resize", this._onResize);
            this._observer?.disconnect();
            this._resizeObserver?.disconnect();
        });
    }

    get memberFirstName() {
        if (!this.store.isSignedIn || !this.store.memberName) return "Sign in";
        return this.store.memberName.split(" ")[0] || "Member";
    }

    get isLightMode() {
        return this.store.theme !== "dark";
    }

    get themeToggleLabel() {
        return this.isLightMode ? "Switch to dark mode" : "Switch to light mode";
    }

    get spacerStyle() {
        return `height: ${this.state.navHeight}px;`;
    }

    get mobileSpacerStyle() {
        return `height: ${this.state.mobileBandHeight}px;`;
    }

    isNavItemActive(item) {
        if (this.store.activePage === "about") {
            return item.key === "about";
        }
        return this.store.activeNav === item.key;
    }

    getNavItemClass(item) {
        const classes = ["ms-nav-item"];
        if (item.featured) classes.push("is-featured");
        if (this.isNavItemActive(item)) classes.push("is-active");
        return classes.join(" ");
    }

    getMobileNavItemClass(item) {
        const classes = ["ms-mobile-nav-item"];
        if (item.featured) classes.push("is-featured");
        if (this.isNavItemActive(item)) classes.push("is-active");
        if (item.action === "privacy") classes.push("is-muted");
        return classes.join(" ");
    }

    onNavClick(item) {
        if (item.action === "privacy") {
            this.onOpenPrivacy();
            return;
        }
        if (item.page === "about") {
            this.navigateToAbout();
            return;
        }
        this.navigateTo(item.key, item.targetId);
    }

    navigateToAbout() {
        this._manualNavLockUntil = Date.now() + 800;
        this.state.mobileMenuOpen = false;
        this.state.socialPopoverOpen = false;
        this.store.openPage("about");
    }

    navigateTo(key, sectionId) {
        const wasAbout = this.store.activePage !== "home";
        this._manualNavLockUntil = Date.now() + 800;
        this.store.activeNav = key;
        this.state.mobileMenuOpen = false;
        this.state.socialPopoverOpen = false;
        this.store.openPage("home", sectionId);
        if (wasAbout) {
            window.setTimeout(() => {
                this._observeHomeSections?.();
            }, 90);
        }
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
        this.state.socialPopoverOpen = false;
        this.store.privacyOpen = true;
    }

    onToggleBanner() {
        this.state.bannerVisible = !this.state.bannerVisible;
    }

    onDismissBanner() {
        this.state.bannerVisible = false;
    }

    onToggleTheme() {
        this.store.toggleTheme();
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.Navbar", MansmithNavbar);
