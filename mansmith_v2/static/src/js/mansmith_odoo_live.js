import { BOOKS_ECOMMERCE_CATALOG, formatPhp } from "./data/mansmith_catalog.js";
import { mountBooksShowcaseStage } from "./stage3d/books_showcase_stage.js";
import { mountCoursesPrismStage } from "./stage3d/courses_prism_stage.js";

const THEME_STORAGE_KEY = "mansmith_theme";

function isOdooEditorActive() {
    if (typeof document === "undefined") return false;
    const body = document.body;
    const html = document.documentElement;
    if (body?.classList.contains("editor_enable")) return true;
    if (body?.classList.contains("editor_has_snippets")) return true;
    if (html?.classList.contains("o_website_builder")) return true;
    try {
        const params = new URLSearchParams(window.location.search || "");
        if (params.get("enable_editor") === "1") return true;
    } catch {
        // Ignore URL access restrictions
    }
    return false;
}

function prefersReducedMotion() {
    try {
        return Boolean(
            window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
        );
    } catch {
        return false;
    }
}

/* -------------------- Theme Toggle (Dark / Light) -------------------- */
function applyTheme(theme) {
    const mode = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.msTheme = mode;
    document.querySelectorAll(".ms-app-shell, .ms-navbar-shell").forEach((el) => {
        el.classList.toggle("is-light-mode", mode === "light");
        el.classList.toggle("is-dark-mode", mode !== "light");
    });
    document.querySelectorAll('[data-ms-action="toggle-theme"]').forEach((btn) => {
        btn.setAttribute("aria-pressed", mode === "light" ? "true" : "false");
        const labelSpan = btn.querySelector("[data-ms-theme-label]");
        if (labelSpan) {
            labelSpan.textContent = mode === "light" ? "Dark" : "Light";
        }
    });
    if (booksStageHandle) {
        booksStageHandle.setTheme(mode);
    }
}

function initTheme() {
    let saved = "dark";
    try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === "light" || stored === "dark") saved = stored;
    } catch {
        // Ignore storage restrictions
    }
    applyTheme(saved);

    document.addEventListener("click", (ev) => {
        const btn = ev.target.closest?.('[data-ms-action="toggle-theme"]');
        if (!btn) return;
        const next = document.documentElement.dataset.msTheme === "light" ? "dark" : "light";
        applyTheme(next);
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            // Ignore storage restrictions
        }
    });
}

/* -------------------- Announcement Bar & Mobile Menu -------------------- */
function initHeaderInteractions() {
    document.addEventListener("click", (ev) => {
        const bannerBtn = ev.target.closest?.('[data-ms-action="toggle-banner"]');
        if (bannerBtn) {
            const bar = bannerBtn.closest(".ms-announcement-bar");
            if (bar) {
                const isCollapsed = bar.classList.toggle("is-collapsed");
                bar.classList.toggle("is-open", !isCollapsed);
            }
            return;
        }

        const menuBtn = ev.target.closest?.('[data-ms-action="toggle-mobile-menu"]');
        if (menuBtn) {
            const drawer = document.querySelector(".ms-mobile-drawer");
            if (drawer) {
                const open = drawer.classList.toggle("is-open");
                menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
            }
        }
    });

    const header = document.querySelector(".ms-navbar");
    const topBand = document.querySelector(".ms-navbar-top-band");
    const onScroll = () => {
        if (!header || !topBand) return;
        const isDesktop = window.innerWidth >= 1024;
        const y = window.scrollY || window.pageYOffset || 0;
        if (isDesktop) {
            header.classList.toggle("is-scrolled", y >= (topBand.offsetHeight || 96));
            topBand.classList.remove("is-mobile-stuck");
        } else {
            header.classList.remove("is-scrolled");
            topBand.classList.toggle("is-mobile-stuck", y > 4);
        }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
}

/* -------------------- Featured Events Carousel -------------------- */
function initFeaturedEventsCarousel() {
    const root = document.querySelector("[data-ms-featured-root]");
    if (!root) return;
    const slides = Array.from(root.querySelectorAll(".ms-fe-slide"));
    const pills = Array.from(root.querySelectorAll(".ms-slide-pill"));
    const counters = Array.from(root.querySelectorAll("[data-ms-fe-counter]"));
    if (slides.length === 0) return;

    let activeIdx = 0;
    const showSlide = (idx) => {
        activeIdx = ((idx % slides.length) + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle("is-active-slide", i === activeIdx));
        pills.forEach((p, i) => {
            p.classList.toggle("is-selected", i === activeIdx);
            p.setAttribute("aria-selected", i === activeIdx ? "true" : "false");
        });
        const label = `${String(activeIdx + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
        counters.forEach((c) => {
            c.textContent = label;
        });
    };

    root.addEventListener("click", (ev) => {
        if (isOdooEditorActive()) return;
        if (ev.target.closest?.('[data-ms-fe="prev"]')) {
            showSlide(activeIdx - 1);
            return;
        }
        if (ev.target.closest?.('[data-ms-fe="next"]')) {
            showSlide(activeIdx + 1);
            return;
        }
        const pill = ev.target.closest?.(".ms-slide-pill");
        if (pill && pill.dataset.slideIndex !== undefined) {
            showSlide(Number(pill.dataset.slideIndex));
        }
    });

    showSlide(0);
}

/* -------------------- Testimonials Carousel -------------------- */
function initTestimonialsCarousel() {
    const section = document.getElementById("testimonials");
    if (!section) return;
    const viewport = section.querySelector(".ms-carousel-perspective");
    const cards = Array.from(section.querySelectorAll(".ms-carousel-card-slot"));
    const counter = section.querySelector("[data-ms-testi-counter]");
    if (!viewport || cards.length === 0) return;

    let idx = 0;
    const focusCard = (nextIdx) => {
        idx = ((nextIdx % cards.length) + cards.length) % cards.length;
        cards.forEach((c, i) => c.classList.toggle("is-active", i === idx));
        const target = cards[idx];
        if (target && !isOdooEditorActive()) {
            viewport.scrollTo({
                left: Math.max(0, target.offsetLeft - 24),
                behavior: "smooth",
            });
        }
        if (counter) {
            counter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
        }
    };

    section.addEventListener("click", (ev) => {
        if (isOdooEditorActive()) return;
        if (ev.target.closest?.('[data-ms-testi="prev"]')) focusCard(idx - 1);
        else if (ev.target.closest?.('[data-ms-testi="next"]')) focusCard(idx + 1);
    });
}

/* -------------------- Filter Tabs & Horizontal Tracks -------------------- */
function initFiltersAndTracks() {
    document.querySelectorAll("[data-ms-filter-group]").forEach((group) => {
        const groupName = group.dataset.msFilterGroup;
        const buttons = Array.from(group.querySelectorAll(".ms-filter-tab"));
        const items = Array.from(
            document.querySelectorAll(`[data-ms-filter-item="${groupName}"]`)
        );

        group.addEventListener("click", (ev) => {
            if (isOdooEditorActive()) return;
            const btn = ev.target.closest?.(".ms-filter-tab");
            if (!btn) return;
            const value = btn.dataset.filterValue || "All";
            buttons.forEach((b) => {
                const active = b === btn;
                b.classList.toggle("is-active", active);
                b.setAttribute("aria-selected", active ? "true" : "false");
            });
            items.forEach((item) => {
                const match =
                    value === "All" ||
                    (item.dataset.filterTrack || "") === value;
                item.classList.toggle("ms-is-hidden-by-filter", !match);
            });
        });
    });

    document.querySelectorAll("[data-ms-hscroll-btn]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetSel = btn.dataset.msHscrollTarget;
            const dir = Number(btn.dataset.msHscrollBtn || 1);
            const track = targetSel ? document.querySelector(targetSel) : null;
            if (track) {
                track.scrollBy({ left: dir * 360, behavior: "smooth" });
            }
        });
    });

    /* Practice Tracks disclosure panels */
    const practiceSection = document.getElementById("practice-events");
    if (practiceSection) {
        const cards = Array.from(practiceSection.querySelectorAll(".ms-track-card"));
        const panels = Array.from(
            practiceSection.querySelectorAll(".ms-track-disclosure-item")
        );
        practiceSection.addEventListener("click", (ev) => {
            if (isOdooEditorActive()) return;
            const closeBtn = ev.target.closest?.("[data-ms-track-close]");
            if (closeBtn) {
                cards.forEach((c) => {
                    c.classList.remove("is-selected");
                    c.setAttribute("aria-pressed", "false");
                });
                panels.forEach((p) => p.classList.remove("is-open"));
                return;
            }
            const card = ev.target.closest?.(".ms-track-card");
            if (!card || !card.dataset.trackId) return;
            const id = card.dataset.trackId;
            const already = card.classList.contains("is-selected");
            cards.forEach((c) => {
                const active = !already && c === card;
                c.classList.toggle("is-selected", active);
                c.setAttribute("aria-pressed", active ? "true" : "false");
            });
            panels.forEach((p) => {
                p.classList.toggle("is-open", !already && p.dataset.trackPanel === id);
            });
        });
    }

    /* Public Schedule live search */
    const evSearch = document.getElementById("ms-ev-search-input");
    const evRows = Array.from(document.querySelectorAll(".ms-ev-row"));
    if (evSearch && evRows.length > 0) {
        evSearch.addEventListener("input", () => {
            const q = evSearch.value.trim().toLowerCase();
            evRows.forEach((row) => {
                const hay = (row.textContent || "").toLowerCase();
                row.classList.toggle("is-hidden-by-filter", Boolean(q && !hay.includes(q)));
            });
        });
    }

    /* Inquiry form local confirmation */
    const inquiryForm = document.querySelector(".ms-inquiry-form");
    if (inquiryForm) {
        inquiryForm.addEventListener("submit", (ev) => {
            if (isOdooEditorActive()) return;
            ev.preventDefault();
            const errEl = inquiryForm.querySelector(".ms-form-error");
            const nameVal = (inquiryForm.querySelector("#inq-name")?.value || "").trim();
            const emailVal = (inquiryForm.querySelector("#inq-email")?.value || "").trim();
            const msgVal = (inquiryForm.querySelector("#inq-msg")?.value || "").trim();
            if (!nameVal || !emailVal || !msgVal) {
                if (errEl) {
                    errEl.textContent = "Please complete your name, email, and message.";
                    errEl.style.display = "block";
                }
                return;
            }
            if (errEl) errEl.style.display = "none";
            const btn = inquiryForm.querySelector('button[type="submit"]');
            if (btn) {
                btn.textContent = "Inquiry Received — Thank You!";
                btn.setAttribute("disabled", "disabled");
            }
        });
        inquiryForm.querySelectorAll(".ms-preset-chip").forEach((chip) => {
            chip.addEventListener("click", () => {
                inquiryForm
                    .querySelectorAll(".ms-preset-chip")
                    .forEach((c) => c.classList.remove("is-selected"));
                chip.classList.add("is-selected");
                const topicInput = inquiryForm.querySelector("#inq-topic");
                if (topicInput) topicInput.value = chip.textContent?.trim() || "";
            });
        });
    }
}

/* -------------------- Live Three.js 3D Stages (Editor-Safe) -------------------- */
let prismStageHandle = null;
let prismPointerCleanup = null;
let booksStageHandle = null;
let stagesMounted = false;

function teardownStages() {
    if (prismPointerCleanup) {
        prismPointerCleanup();
        prismPointerCleanup = null;
    }
    if (prismStageHandle) {
        prismStageHandle.destroy();
        prismStageHandle = null;
    }
    if (booksStageHandle) {
        booksStageHandle.destroy();
        booksStageHandle = null;
    }
    const prismEl = document.querySelector(".ms-courses-webgl");
    if (prismEl) prismEl.innerHTML = "";
    const bookEl = document.querySelector(".ms-bk-webgl-mount");
    if (bookEl) bookEl.innerHTML = "";
    stagesMounted = false;
}

function mountLiveStages() {
    const prismEl = document.querySelector(".ms-courses-webgl");
    if (prismEl && globalThis.MansmithThreeVendor?.THREE) {
        prismEl.innerHTML = "";
        prismStageHandle = mountCoursesPrismStage(prismEl, {
            reducedMotion: prefersReducedMotion(),
            onUnavailable: () => {
                prismStageHandle = null;
            },
        });
        const section = prismEl.closest("section");
        if (prismStageHandle && section) {
            const onMove = (ev) => {
                const r = section.getBoundingClientRect();
                if (r.width <= 0 || r.height <= 0) return;
                prismStageHandle?.setPointer(
                    ((ev.clientX - r.left) / r.width) * 2 - 1,
                    ((ev.clientY - r.top) / r.height) * 2 - 1
                );
            };
            const onLeave = () => prismStageHandle?.setPointer(0, 0);
            section.addEventListener("pointermove", onMove);
            section.addEventListener("pointerleave", onLeave);
            prismPointerCleanup = () => {
                section.removeEventListener("pointermove", onMove);
                section.removeEventListener("pointerleave", onLeave);
            };
        }
    }

    const bookEl = document.querySelector(".ms-bk-webgl-mount");
    if (bookEl && globalThis.MansmithThreeVendor?.THREE && BOOKS_ECOMMERCE_CATALOG.length > 0) {
        bookEl.innerHTML = "";
        let activeIdx = 0;
        const theme = document.documentElement.dataset.msTheme === "light" ? "light" : "dark";
        booksStageHandle = mountBooksShowcaseStage(bookEl, {
            initialBook: BOOKS_ECOMMERCE_CATALOG[0],
            theme,
            autoRotate: false,
            reducedMotion: prefersReducedMotion(),
            preloadUrls: BOOKS_ECOMMERCE_CATALOG.map((b) => b.coverUrl),
            onUnavailable: () => {
                booksStageHandle = null;
            },
        });

        const titleEl = document.querySelector("[data-ms-bk-active-title]");
        const authorEl = document.querySelector("[data-ms-bk-active-author]");
        const priceEl = document.querySelector("[data-ms-bk-active-price]");
        const counterEl = document.querySelector("[data-ms-bk-counter]");
        const selectBook = (idx) => {
            activeIdx = ((idx % BOOKS_ECOMMERCE_CATALOG.length) + BOOKS_ECOMMERCE_CATALOG.length) % BOOKS_ECOMMERCE_CATALOG.length;
            const b = BOOKS_ECOMMERCE_CATALOG[activeIdx];
            booksStageHandle?.setBook(b);
            booksStageHandle?.setViewPreset("hero");
            if (titleEl) titleEl.textContent = b.title;
            if (authorEl) authorEl.textContent = b.author;
            if (priceEl) priceEl.textContent = formatPhp(b.pricePhp);
            if (counterEl) {
                counterEl.textContent = `${String(activeIdx + 1).padStart(2, "0")} / ${String(BOOKS_ECOMMERCE_CATALOG.length).padStart(2, "0")}`;
            }
            document.querySelectorAll("[data-ms-bk-select]").forEach((btn, i) => {
                btn.classList.toggle("is-active", i === activeIdx);
            });
        };

        document.querySelectorAll("[data-ms-bk-prev]").forEach((b) =>
            b.addEventListener("click", () => selectBook(activeIdx - 1))
        );
        document.querySelectorAll("[data-ms-bk-next]").forEach((b) =>
            b.addEventListener("click", () => selectBook(activeIdx + 1))
        );
        document.querySelectorAll("[data-ms-bk-select]").forEach((b) =>
            b.addEventListener("click", () => selectBook(Number(b.dataset.msBkSelect || 0)))
        );
        document.querySelectorAll("[data-ms-bk-preset]").forEach((b) =>
            b.addEventListener("click", () => booksStageHandle?.setViewPreset(b.dataset.msBkPreset))
        );
    }

    stagesMounted = true;
}

function syncStages() {
    if (isOdooEditorActive()) {
        if (stagesMounted) teardownStages();
        return;
    }
    if (!stagesMounted) mountLiveStages();
}

function init() {
    initTheme();
    initHeaderInteractions();
    initFeaturedEventsCarousel();
    initTestimonialsCarousel();
    initFiltersAndTracks();
    syncStages();

    const obs = new MutationObserver(() => syncStages());
    if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    if (document.documentElement) {
        obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
    init();
}
