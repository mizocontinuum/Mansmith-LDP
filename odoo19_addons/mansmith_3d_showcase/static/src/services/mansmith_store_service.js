/** @odoo-module **/

import { reactive } from "@odoo/owl";
import { rpc } from "@web/core/network/rpc";
import { registry } from "@web/core/registry";
import { SEMINAR_PROGRAMS } from "../data/mansmith_catalog";

let toastTimerId = null;

const THEME_STORAGE_KEY = "mansmith_theme";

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
        activeNav: "home",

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

        jumpToInquiry(topic) {
            if (topic) {
                store.inquiryTopic = topic;
            }
            const el = document.getElementById("inquiries");
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        },

        scrollToSection(sectionId) {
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
