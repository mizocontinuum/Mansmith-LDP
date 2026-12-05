/** @odoo-module **/

import { Component, onMounted, onWillUnmount, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import {
    AWARD_PROGRAMS,
    BOOKS_ECOMMERCE_CATALOG,
    CONFERENCES_CATALOG,
    formatPhp,
    SEMINAR_PROGRAMS,
    TRAINING_GROUP_DIVISIONS,
} from "../../data/mansmith_catalog";
import { mansmithStore } from "../../services/mansmith_store_service";

export class DrawersAndModals extends Component {
    static template = "mansmith_3d_showcase.DrawersAndModals";
    static props = {};

    setup() {
        this.store = useState(mansmithStore);
        this.state = useState({
            showTop: false,
            delegateEmail: "",
            checkoutSubmitting: false,
            orderPlaced: false,
            orderReference: "",
            checkoutError: "",
            nameInput: this.store.memberName || "",
            emailInput: this.store.memberEmail || "",
            accountError: "",
            searchQuery: "",
        });

        this._onScroll = () => {
            this.state.showTop = window.scrollY > 520;
        };

        this._onKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                this.store.searchOpen = !this.store.searchOpen;
            } else if (e.key === "Escape") {
                this.state.orderPlaced = false;
                this.store.closeAllModals();
            }
        };

        onMounted(() => {
            window.addEventListener("scroll", this._onScroll, { passive: true });
            window.addEventListener("keydown", this._onKeyDown);
            this._onScroll();
        });

        onWillUnmount(() => {
            window.removeEventListener("scroll", this._onScroll);
            window.removeEventListener("keydown", this._onKeyDown);
        });
    }

    get hasLargeGroup() {
        return this.store.cartItems.some(
            (i) => i.kind === "seminar" && i.quantity >= 5
        );
    }

    get matchingPrograms() {
        const q = this.state.searchQuery.trim().toLowerCase();
        return SEMINAR_PROGRAMS.filter(
            (p) =>
                !q ||
                p.title.toLowerCase().includes(q) ||
                p.subtitle.toLowerCase().includes(q) ||
                p.faculty.toLowerCase().includes(q)
        ).slice(0, 3);
    }

    get matchingConferences() {
        const q = this.state.searchQuery.trim().toLowerCase();
        return CONFERENCES_CATALOG.filter(
            (c) =>
                !q ||
                c.title.toLowerCase().includes(q) ||
                c.tagline.toLowerCase().includes(q) ||
                c.categoryLabel.toLowerCase().includes(q)
        ).slice(0, 3);
    }

    get matchingAwards() {
        const q = this.state.searchQuery.trim().toLowerCase();
        return AWARD_PROGRAMS.filter(
            (aw) =>
                !q ||
                aw.name.toLowerCase().includes(q) ||
                aw.acronym.toLowerCase().includes(q) ||
                aw.tagline.toLowerCase().includes(q)
        ).slice(0, 3);
    }

    get matchingDivisions() {
        const q = this.state.searchQuery.trim().toLowerCase();
        return TRAINING_GROUP_DIVISIONS.filter(
            (d) =>
                !q ||
                d.name.toLowerCase().includes(q) ||
                d.tagline.toLowerCase().includes(q) ||
                d.shortLabel.toLowerCase().includes(q)
        ).slice(0, 3);
    }

    get matchingBooks() {
        const q = this.state.searchQuery.trim().toLowerCase();
        return BOOKS_ECOMMERCE_CATALOG.filter(
            (b) =>
                !q ||
                b.title.toLowerCase().includes(q) ||
                b.subtitle.toLowerCase().includes(q) ||
                b.author.toLowerCase().includes(q) ||
                b.category.toLowerCase().includes(q)
        ).slice(0, 3);
    }

    get totalSearchMatches() {
        return (
            this.matchingPrograms.length +
            this.matchingBooks.length +
            this.matchingConferences.length +
            this.matchingAwards.length +
            this.matchingDivisions.length
        );
    }

    formatPrice(amount) {
        return formatPhp(amount);
    }

    getDivisionBorderStyle(division) {
        return `background: linear-gradient(90deg, ${division.accentFrom}, ${division.accentTo});`;
    }

    onScrollTop() {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    onOpenBagFromToast() {
        this.store.dismissToast();
        this.store.cartOpen = true;
    }

    onCloseOutline() {
        this.store.outlineProgramId = null;
    }

    onReserveFromOutline(program) {
        this.store.addProgram(program);
        this.store.outlineProgramId = null;
    }

    onCloseCart() {
        this.state.orderPlaced = false;
        this.store.cartOpen = false;
    }

    onBrowseBooksFromBag() {
        this.onCloseCart();
        this.store.openBookStore();
    }

    async onCheckoutSubmit() {
        const trimmed = this.state.delegateEmail.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            this.state.checkoutError =
                "Enter a valid email address for booking confirmation.";
            return;
        }
        this.state.checkoutError = "";
        this.state.checkoutSubmitting = true;
        const res = await this.store.submitReservation(trimmed);
        this.state.checkoutSubmitting = false;
        if (res && res.ok) {
            this.state.orderReference = res.reference || "";
            this.state.orderPlaced = true;
        } else {
            this.state.checkoutError =
                (res && res.error) || "Unable to complete reservation.";
        }
    }

    onCloseAccount() {
        this.store.accountOpen = false;
    }

    onSubmitAccount() {
        if (!this.state.nameInput.trim()) {
            this.state.accountError = "Please enter your name.";
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.state.emailInput.trim())) {
            this.state.accountError = "Please enter a valid email address.";
            return;
        }
        this.state.accountError = "";
        this.store.signIn(this.state.nameInput.trim(), this.state.emailInput.trim());
        this.store.accountOpen = false;
    }

    onSignOut() {
        this.store.signOut();
        this.store.accountOpen = false;
    }

    onOpenBagFromAccount() {
        this.store.accountOpen = false;
        this.store.cartOpen = true;
    }

    onClosePrivacy() {
        this.store.privacyOpen = false;
    }

    onCloseConference() {
        this.store.activeConference = null;
    }

    onInquireConference(title) {
        this.store.activeConference = null;
        this.store.jumpToInquiry(`Conference Inquiry: ${title}`);
    }

    onViewForumsFromConference() {
        this.store.activeConference = null;
        this.store.scrollToSection("featured-events");
    }

    onCloseAward() {
        this.store.activeAward = null;
    }

    onInquireAward(name) {
        this.store.activeAward = null;
        this.store.jumpToInquiry(`Award Nomination Inquiry: ${name}`);
    }

    onViewConferencesFromAward() {
        this.store.activeAward = null;
        this.store.scrollToSection("conferences");
    }

    onCloseScholar() {
        this.store.scholarOpen = false;
    }

    onApplyScholar() {
        this.store.scholarOpen = false;
        this.store.jumpToInquiry("Mansmith Executive Scholar Program");
    }

    onViewScheduleFromScholar() {
        this.store.scholarOpen = false;
        this.store.scrollToSection("practice-events");
    }

    onCloseDivision() {
        this.store.activeDivision = null;
    }

    onInquireDivision(name) {
        this.store.activeDivision = null;
        this.store.jumpToInquiry(name);
    }

    onViewScheduleFromDivision() {
        this.store.activeDivision = null;
        this.store.scrollToSection("practice-events");
    }

    onCloseSearch() {
        this.store.searchOpen = false;
    }

    onSearchPickProgram(program) {
        this.store.searchOpen = false;
        this.store.openOutline(program.id);
    }

    onSearchPickConference(conf) {
        this.store.searchOpen = false;
        this.store.openConference(conf);
    }

    onSearchPickAward(award) {
        this.store.searchOpen = false;
        this.store.openAward(award);
    }

    onSearchPickDivision(division) {
        this.store.searchOpen = false;
        this.store.openDivision(division);
    }

    onSearchPickBook(book) {
        this.store.searchOpen = false;
        this.store.openBookStore(book.id);
    }
}

registry
    .category("public_components")
    .add("mansmith_3d_showcase.DrawersAndModals", DrawersAndModals);
