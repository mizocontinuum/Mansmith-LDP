/** @odoo-module **/

import { reactive } from "@odoo/owl";
import { rpc } from "@web/core/network/rpc";
import { registry } from "@web/core/registry";
import { SEMINAR_PROGRAMS } from "../data/mansmith_catalog";

let toastTimerId = null;

const THEME_STORAGE_KEY = "mansmith_theme";

const SECTION_TO_NAV = {
    top: "home",
    testimonials: "articles",
    conferences: "conferences",
    awards: "awards",
    "practice-events": "public-schedule",
    "training-group": "in-house",
    publications: "books",
};

function loadInitialPage() {
    try {
        const hash = (window.location.hash || "").toLowerCase();
        if (hash === "#about-us" || hash === "#about") {
            return "about";
        }
        if (hash === "#conferences-page" || hash === "#conferences") {
            return "conferences";
        }
        if (hash === "#awards-page" || hash === "#awards") {
            return "awards";
        }
    } catch {
        // Ignore location access restrictions
    }
    return "home";
}

function loadInitialTheme() {
    try {
        const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === "dark" || saved === "light") {
            return saved;
        }
    } catch {
        // Ignore storage restrictions
    }
    return "light";
}

function applyDocumentTheme(theme) {
    if (typeof document !== "undefined" && document.documentElement) {
        document.documentElement.dataset.msTheme = theme;
    }
}

function createMansmithStore() {
    const initialTheme = loadInitialTheme();
    const initialPage = loadInitialPage();
    applyDocumentTheme(initialTheme);

    const store = reactive({
        theme: initialTheme,
        cartItems: [],
        toastLabel: null,
        outlineProgramId: null,
        activeConference: null,
        activeAward: null,
        activeDivision: null,
        privacyOpen: false,
        scholarOpen: false,
        accountOpen: false,
        cartOpen: false,
        searchOpen: false,
        isSignedIn: false,
        memberName: "",
        memberEmail: "",
        inquiryTopic: "2026 Mansmith Prosperity Forum",
        activePage: initialPage,
        activeNav:
            initialPage === "about" ||
            initialPage === "conferences" ||
            initialPage === "awards"
                ? initialPage
                : "home",

        setTheme(mode) {
            const next = mode === "dark" ? "dark" : "light";
            store.theme = next;
            applyDocumentTheme(next);
            try {
                window.localStorage.setItem(THEME_STORAGE_KEY, next);
            } catch {
                // Ignore storage restrictions
            }
        },

        toggleTheme() {
            store.setTheme(store.theme === "light" ? "dark" : "light");
        },

        get bagCount() {
            return store.cartItems.reduce((total, item) => total + item.quantity, 0);
        },

        get cartQuantities() {
            const map = {};
            for (const item of store.cartItems) {
                map[item.id] = item.quantity;
            }
            return map;
        },

        get outlineProgram() {
            return SEMINAR_PROGRAMS.find((p) => p.id === store.outlineProgramId) || null;
        },

        get cartSubtotal() {
            return store.cartItems.reduce(
                (sum, item) => sum + item.pricePhp * item.quantity,
                0
            );
        },

        showToast(label) {
            store.toastLabel = label;
            if (toastTimerId) {
                window.clearTimeout(toastTimerId);
            }
            toastTimerId = window.setTimeout(() => {
                store.toastLabel = null;
            }, 4000);
        },

        dismissToast() {
            if (toastTimerId) {
                window.clearTimeout(toastTimerId);
                toastTimerId = null;
            }
            store.toastLabel = null;
        },

        addCartItem(newItem, openDrawerImmediately = false) {
            const existing = store.cartItems.find((i) => i.id === newItem.id);
            if (existing) {
                existing.quantity += 1;
            } else {
                store.cartItems.push({ ...newItem, quantity: 1 });
            }
            if (openDrawerImmediately) {
                store.cartOpen = true;
            } else {
                store.showToast(newItem.title);
            }
        },

        reserveFeaturedEvent(ev) {
            store.addCartItem(
                {
                    id: ev.programId,
                    kind: "seminar",
                    title: ev.title,
                    subtitle: `${ev.dateLabel} · ${ev.formatLabel}`,
                    pricePhp: ev.pricePhp,
                },
                true
            );
        },

        addProgram(program) {
            store.addCartItem(
                {
                    id: program.id,
                    kind: "seminar",
                    title: program.title,
                    subtitle: `${program.dateLabel} · ${program.formatLabel}`,
                    pricePhp: program.pricePhp,
                },
                false
            );
        },

        updateQty(id, delta) {
            const item = store.cartItems.find((i) => i.id === id);
            if (!item) return;
            item.quantity += delta;
            if (item.quantity <= 0) {
                store.cartItems = store.cartItems.filter((i) => i.id !== id);
            }
        },

        removeCartItem(id) {
            store.cartItems = store.cartItems.filter((i) => i.id !== id);
        },

        clearCart() {
            store.cartItems = [];
        },

        openOutline(programId) {
            store.outlineProgramId = programId;
        },

        openConference(conf) {
            store.activeConference = conf;
        },

        openAward(award) {
            store.activeAward = award;
        },

        openDivision(division) {
            store.activeDivision = division;
        },

        openPage(page, sectionId = null) {
            const nextPage =
                page === "about"
                    ? "about"
                    : page === "conferences"
                      ? "conferences"
                      : page === "awards"
                        ? "awards"
                        : "home";
            store.activePage = nextPage;
            if (nextPage === "about" || nextPage === "conferences" || nextPage === "awards") {
                store.activeNav = nextPage;
                const nextHash =
                    nextPage === "about"
                        ? "#about-us"
                        : nextPage === "conferences"
                          ? "#conferences"
                          : "#awards";
                try {
                    window.history?.replaceState?.(null, "", nextHash);
                } catch {
                    // Ignore history restrictions
                }
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }

            store.activeNav = SECTION_TO_NAV[sectionId] || "home";
            try {
                const nextHash = sectionId && sectionId !== "top" ? `#${sectionId}` : "#top";
                window.history?.replaceState?.(null, "", nextHash);
            } catch {
                // Ignore history restrictions
            }

            window.setTimeout(() => {
                if (!sectionId || sectionId === "top") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                    return;
                }
                const el = document.getElementById(sectionId);
                if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }, 45);
        },

        jumpToInquiry(topic) {
            if (topic) {
                store.inquiryTopic = topic;
            }
            store.scrollToSection("inquiries");
        },

        scrollToSection(sectionId) {
            if (store.activePage !== "home") {
                store.openPage("home", sectionId);
                return;
            }
            if (!sectionId || sectionId === "top") {
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }
            const el = document.getElementById(sectionId);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        },

        closeAllModals() {
            store.outlineProgramId = null;
            store.activeConference = null;
            store.activeAward = null;
            store.activeDivision = null;
            store.privacyOpen = false;
            store.scholarOpen = false;
            store.accountOpen = false;
            store.cartOpen = false;
            store.searchOpen = false;
            store.dismissToast();
        },

        signIn(name, email) {
            store.memberName = name;
            store.memberEmail = email;
            store.isSignedIn = true;
        },

        signOut() {
            store.isSignedIn = false;
            store.memberName = "";
            store.memberEmail = "";
        },

        async submitInquiry(payload) {
            try {
                const res = await rpc("/mansmith/api/inquiry", payload);
                if (res && typeof res.ok === "boolean") {
                    return res;
                }
            } catch {
                // Allow static snippet demo mode when no backend session is active
            }
            return { ok: true, id: Date.now() };
        },

        async submitReservation(delegateEmail) {
            const itemsSnapshot = store.cartItems.map((i) => ({ ...i }));
            try {
                const res = await rpc("/mansmith/api/reservation", {
                    delegate_email: delegateEmail,
                    items: itemsSnapshot,
                });
                if (res && typeof res.ok === "boolean") {
                    if (res.ok) store.clearCart();
                    return res;
                }
            } catch {
                // Graceful fallback when running standalone frontend bundle
            }
            store.clearCart();
            return { ok: true, reference: `MS-${Date.now()}` };
        },
    });

    return store;
}

export const mansmithStore = createMansmithStore();

export const mansmithStoreService = {
    start() {
        return mansmithStore;
    },
};

registry.category("services").add("mansmith_store", mansmithStoreService);
