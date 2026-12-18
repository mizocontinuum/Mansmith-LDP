/** @odoo-module **/

import { reactive } from "@odoo/owl";
import { rpc } from "@web/core/network/rpc";
import { registry } from "@web/core/registry";
import {
    AWARD_PROGRAMS,
    DEFAULT_EVENT_BANNER,
    IN_HOUSE_MODULES,
    SEMINAR_PROGRAMS,
} from "../data/mansmith_catalog";
import { smoothScrollToElement, smoothScrollToY } from "./motion_utils";

let toastTimerId = null;

const THEME_STORAGE_KEY = "mansmith_theme";

const SECTION_TO_NAV = {
    top: "home",
    "featured-events": "home",
    testimonials: "articles",
    articles: "articles",
    conferences: "conferences",
    awards: "awards",
    courses: "home",
    "practice-events": "events",
    "training-group": "in-house",
    publications: "books",
    partners: "home",
    inquiries: "home",
};

const HOME_SECTION_HASHES = new Set([
    "featured-events",
    "testimonials",
    "courses",
    "practice-events",
    "training-group",
    "publications",
    "partners",
    "inquiries",
]);

function parseHashRoute(rawHash) {
    const hash = String(rawHash || "").toLowerCase().trim();
    if (!hash || hash === "#" || hash === "#home" || hash === "#top") {
        return { page: "home", sectionId: null };
    }
    if (hash === "#articles") {
        return { page: "home", sectionId: "testimonials" };
    }
    if (hash === "#about-us" || hash === "#about") {
        return { page: "about", sectionId: null };
    }
    if (hash === "#who-we-are" || hash === "#who-we-are-page") {
        return { page: "who-we-are", sectionId: null };
    }
    if (hash === "#conferences-page" || hash === "#conferences") {
        return { page: "conferences", sectionId: null };
    }
    if (hash === "#awards-page" || hash === "#awards") {
        return { page: "awards", sectionId: null };
    }
    if (
        hash === "#events-page" ||
        hash === "#events" ||
        hash === "#public-schedule" ||
        hash === "#public-seminars"
    ) {
        return { page: "events", sectionId: null };
    }
    if (hash === "#in-house-page" || hash === "#in-house" || hash === "#inhouse") {
        return { page: "in-house", sectionId: null };
    }
    if (hash === "#privacy-policy" || hash === "#privacy" || hash === "#privacy-page") {
        return { page: "privacy", sectionId: null };
    }
    if (hash === "#books" || hash === "#books-page" || hash === "#bookstore") {
        return { page: "books", sectionId: null };
    }
    const bare = hash.startsWith("#") ? hash.slice(1) : hash;
    if (HOME_SECTION_HASHES.has(bare)) {
        return { page: "home", sectionId: bare };
    }
    return { page: "home", sectionId: null };
}

function loadInitialRoute() {
    try {
        return parseHashRoute(window.location.hash);
    } catch {
        // Ignore location access restrictions
    }
    return { page: "home", sectionId: null };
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
    return "dark";
}

function applyDocumentTheme(theme) {
    if (typeof document !== "undefined" && document.documentElement) {
        document.documentElement.dataset.msTheme = theme;
    }
}

function createMansmithStore() {
    const initialTheme = loadInitialTheme();
    const initialRoute = loadInitialRoute();
    const initialPage = initialRoute.page;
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
        inquiryRequestSeq: 0,
        activePage: initialPage,
        initialSectionId: initialRoute.sectionId,
        selectedBookId: null,
        activeNav:
            initialPage === "who-we-are"
                ? "about"
                : initialPage === "about" ||
                    initialPage === "conferences" ||
                    initialPage === "awards" ||
                    initialPage === "events" ||
                    initialPage === "in-house" ||
                    initialPage === "books" ||
                    initialPage === "privacy"
                  ? initialPage
                  : SECTION_TO_NAV[initialRoute.sectionId] || "home",
        programsCatalog: SEMINAR_PROGRAMS.map((p) => ({ ...p })),
        awardsCatalog: AWARD_PROGRAMS.map((a) => ({ ...a })),
        inHouseCatalog: IN_HOUSE_MODULES.map((m) => ({
            ...m,
            bullets: Array.isArray(m.bullets) ? [...m.bullets] : [],
        })),
        eventBanner: { ...DEFAULT_EVENT_BANNER },
        catalogLoadedFromBackend: false,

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
            return this.cartItems.reduce((total, item) => total + item.quantity, 0);
        },

        get cartQuantities() {
            const map = {};
            for (const item of this.cartItems) {
                map[item.id] = item.quantity;
            }
            return map;
        },

        get outlineProgram() {
            return (
                this.programsCatalog.find((p) => p.id === this.outlineProgramId) || null
            );
        },

        get cartSubtotal() {
            return this.cartItems.reduce(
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

        addCartItem(newItem, openDrawerImmediately = false, qtyToAdd = 1) {
            const count = Math.max(1, Number(qtyToAdd) || 1);
            const existing = store.cartItems.find((i) => i.id === newItem.id);
            if (existing) {
                existing.quantity += count;
            } else {
                store.cartItems.push({ ...newItem, quantity: count });
            }
            if (openDrawerImmediately) {
                store.cartOpen = true;
            } else {
                store.showToast(
                    count > 1 ? `${count}× ${newItem.title}` : newItem.title
                );
            }
        },

        addBook(book, quantity = 1, openDrawerImmediately = false) {
            store.addCartItem(
                {
                    id: book.id,
                    kind: "book",
                    title: book.title,
                    subtitle: `${book.author} · ${book.edition}`,
                    pricePhp: book.pricePhp,
                },
                openDrawerImmediately,
                quantity
            );
        },

        openBookStore(bookId = null) {
            if (bookId) {
                store.selectedBookId = bookId;
            }
            store.openPage("books");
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
            if (!program || !program.id) {
                return;
            }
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

        openPage(page, sectionId = null, hashOverride = null, historyMode = "push") {
            const nextPage =
                page === "about"
                    ? "about"
                    : page === "who-we-are"
                      ? "who-we-are"
                      : page === "conferences"
                        ? "conferences"
                        : page === "awards"
                          ? "awards"
                          : page === "events"
                            ? "events"
                            : page === "in-house"
                              ? "in-house"
                              : page === "books"
                                ? "books"
                                : page === "privacy"
                                  ? "privacy"
                                  : "home";
            store.activePage = nextPage;
            store.initialSectionId = null;

            const updateHistoryHash = (nextHash) => {
                if (historyMode === "none" || !nextHash) return;
                try {
                    const curHash = window.location.hash || "";
                    if (historyMode === "push" && curHash !== nextHash) {
                        window.history?.pushState?.(null, "", nextHash);
                    } else {
                        window.history?.replaceState?.(null, "", nextHash);
                    }
                } catch {
                    // Ignore history restrictions
                }
            };

            if (
                nextPage === "about" ||
                nextPage === "who-we-are" ||
                nextPage === "conferences" ||
                nextPage === "awards" ||
                nextPage === "events" ||
                nextPage === "in-house" ||
                nextPage === "books" ||
                nextPage === "privacy"
            ) {
                store.activeNav = nextPage === "who-we-are" ? "about" : nextPage;
                const defaultHash =
                    nextPage === "about"
                        ? "#about-us"
                        : nextPage === "who-we-are"
                          ? "#who-we-are"
                          : nextPage === "conferences"
                            ? "#conferences"
                            : nextPage === "awards"
                              ? "#awards"
                              : nextPage === "events"
                                ? "#public-schedule"
                                : nextPage === "in-house"
                                  ? "#in-house"
                                  : nextPage === "books"
                                    ? "#books"
                                    : "#privacy-policy";
                updateHistoryHash(hashOverride || defaultHash);
                smoothScrollToY(0, 560);
                return;
            }

            store.activeNav = SECTION_TO_NAV[sectionId] || "home";
            const nextHash =
                hashOverride ||
                (sectionId && sectionId !== "top" ? `#${sectionId}` : "#home");
            updateHistoryHash(nextHash);

            window.setTimeout(() => {
                if (!sectionId || sectionId === "top") {
                    smoothScrollToY(0, 560);
                    return;
                }
                const el = document.getElementById(sectionId);
                if (el) {
                    smoothScrollToElement(el, 74, 620);
                }
            }, 45);
        },

        syncFromLocationHash() {
            if (typeof window === "undefined") return;
            store.closeAllModals();
            const route = parseHashRoute(window.location.hash);
            store.openPage(route.page, route.sectionId, null, "none");
        },

        jumpToInquiry(topic) {
            if (topic) {
                store.inquiryTopic = topic;
            }
            store.inquiryRequestSeq += 1;
            store.scrollToSection("inquiries");
        },

        scrollToSection(sectionId) {
            if (store.activePage !== "home") {
                store.openPage("home", sectionId);
                return;
            }
            store.activeNav = SECTION_TO_NAV[sectionId] || "home";
            try {
                const nextHash =
                    sectionId && sectionId !== "top" ? `#${sectionId}` : "#home";
                if (window.location.hash !== nextHash) {
                    window.history?.pushState?.(null, "", nextHash);
                }
            } catch {
                // Ignore history restrictions
            }
            if (!sectionId || sectionId === "top") {
                smoothScrollToY(0, 560);
                return;
            }
            const el = document.getElementById(sectionId);
            if (el) {
                smoothScrollToElement(el, 74, 620);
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

        async loadBackendCatalog() {
            if (typeof window === "undefined" || typeof window.fetch !== "function") {
                return;
            }
            try {
                const res = await window.fetch("/mansmith/api/catalog", {
                    headers: { Accept: "application/json" },
                });
                const ctype = res.headers?.get("content-type") || "";
                if (!res.ok || !ctype.includes("application/json")) {
                    return;
                }
                const data = await res.json();
                if (Array.isArray(data?.programs) && data.programs.length > 0) {
                    store.programsCatalog = data.programs.map((row) => {
                        const fallback =
                            SEMINAR_PROGRAMS.find((p) => p.id === row.code) || {};
                        return {
                            ...fallback,
                            id: row.code || fallback.id,
                            title: row.name || fallback.title || "",
                            subtitle: row.subtitle || fallback.subtitle || "",
                            category: row.category || fallback.category || "Public Schedule",
                            discipline: row.discipline || fallback.discipline || "Marketing",
                            scheduleStatus:
                                row.schedule_status || fallback.scheduleStatus || "scheduled",
                            dateLabel: row.date_label || fallback.dateLabel || "",
                            monthLabel: row.month_label || fallback.monthLabel || "TBA",
                            dayLabel: row.day_label || fallback.dayLabel || "--",
                            timeLabel: row.time_label || fallback.timeLabel || "",
                            startDateLabel:
                                row.start_date_label || fallback.startDateLabel || "",
                            endDateLabel:
                                row.end_date_label || fallback.endDateLabel || "",
                            registrationDeadline:
                                row.registration_deadline ||
                                fallback.registrationDeadline ||
                                "",
                            formatLabel: row.format_label || fallback.formatLabel || "",
                            venueLabel: row.venue_label || fallback.venueLabel || "",
                            imageUrl: row.image_url || fallback.imageUrl || "",
                            posterCrop:
                                typeof row.poster_crop === "boolean"
                                    ? row.poster_crop
                                    : Boolean(fallback.posterCrop),
                            faculty: row.faculty || fallback.faculty || "",
                            audience: row.audience || fallback.audience || "",
                            pricePhp: Number(
                                row.price_php ?? fallback.pricePhp ?? 0
                            ),
                            priceNote: row.price_note || fallback.priceNote || "",
                            modules:
                                Array.isArray(fallback.modules) && fallback.modules.length > 0
                                    ? fallback.modules
                                    : [
                                          {
                                              code: "01",
                                              title: row.discipline || "Executive Curriculum",
                                              summary:
                                                  row.subtitle ||
                                                  "Applied Mansmith & Fielders framework session.",
                                          },
                                      ],
                        };
                    });
                }
                if (Array.isArray(data?.awards) && data.awards.length > 0) {
                    store.awardsCatalog = data.awards.map((row) => {
                        const fallback =
                            AWARD_PROGRAMS.find((a) => a.id === row.code) || {};
                        return {
                            ...fallback,
                            id: row.code || fallback.id,
                            indexLabel: row.index_label || fallback.indexLabel || "",
                            acronym: row.acronym || fallback.acronym || "",
                            name: row.name || fallback.name || "",
                            track: row.track || fallback.track || "",
                            cadence: row.cadence || fallback.cadence || "",
                            cropClass: row.crop_class || fallback.cropClass || "",
                            tagline: row.tagline || fallback.tagline || "",
                            description: row.description || fallback.description || "",
                            eligibility: row.eligibility || fallback.eligibility || "",
                        };
                    });
                }
                if (Array.isArray(data?.inhouse) && data.inhouse.length > 0) {
                    store.inHouseCatalog = data.inhouse.map((row, idx) => {
                        const fallback =
                            IN_HOUSE_MODULES.find((m) => m.id === row.code) || {};
                        const parsedBullets =
                            typeof row.bullet_points === "string" && row.bullet_points.trim()
                                ? row.bullet_points
                                      .split(/\r?\n/)
                                      .map((line) => line.trim())
                                      .filter(Boolean)
                                : Array.isArray(fallback.bullets)
                                  ? fallback.bullets
                                  : [];
                        return {
                            ...fallback,
                            id: row.code || fallback.id || `inhouse-${idx + 1}`,
                            index:
                                row.index_label ||
                                fallback.index ||
                                String(idx + 1).padStart(2, "0"),
                            name: row.name || fallback.name || "",
                            iconKey: row.icon_key || fallback.iconKey || "market-intelligence",
                            pillarTag: row.pillar_tag || fallback.pillarTag || "",
                            audience: row.audience || fallback.audience || "",
                            deliveryFormat:
                                row.delivery_format ||
                                fallback.deliveryFormat ||
                                "On-Site or Live Virtual",
                            summary: row.summary || fallback.summary || "",
                            bullets: parsedBullets,
                        };
                    });
                }
                if (data?.event_banner && typeof data.event_banner === "object") {
                    const b = data.event_banner;
                    store.eventBanner = {
                        enabled: b.enabled !== false,
                        programId: b.program_code ?? DEFAULT_EVENT_BANNER.programId,
                        badgeLabel: b.badge_label || DEFAULT_EVENT_BANNER.badgeLabel,
                        title: b.title || DEFAULT_EVENT_BANNER.title,
                        formatLabel: b.format_label || DEFAULT_EVENT_BANNER.formatLabel,
                        startLabel:
                            b.start_date_label || DEFAULT_EVENT_BANNER.startLabel,
                        endLabel: b.end_date_label || DEFAULT_EVENT_BANNER.endLabel,
                        deadlineLabel:
                            b.registration_deadline || DEFAULT_EVENT_BANNER.deadlineLabel,
                        deadlineCaption:
                            b.deadline_caption || DEFAULT_EVENT_BANNER.deadlineCaption,
                        ctaLabel: b.cta_label || DEFAULT_EVENT_BANNER.ctaLabel,
                    };
                }
                store.catalogLoadedFromBackend = true;
            } catch {
                // Static catalog remains active seamlessly outside Odoo backend
            }
        },
    });

    store.loadBackendCatalog();

    return store;
}

export const mansmithStore = createMansmithStore();

export const mansmithStoreService = {
    start() {
        return mansmithStore;
    },
};

registry.category("services").add("mansmith_store", mansmithStoreService);
