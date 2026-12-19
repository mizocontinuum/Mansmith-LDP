import { BOOKS_ECOMMERCE_CATALOG, formatPhp } from "./data/mansmith_catalog.js";
import { mountBooksShowcaseStage } from "./stage3d/books_showcase_stage.js";
import { mountCoursesPrismStage } from "./stage3d/courses_prism_stage.js";

const VIEW_PRESETS = [
    { key: "hero", label: "3/4 View" },
    { key: "front", label: "Front" },
    { key: "spine", label: "Spine" },
    { key: "back", label: "Back" },
];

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
        // Ignore URL parsing issues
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

let prismHandle = null;
let prismSectionCleanup = null;
let booksHandle = null;
let mounted = false;

function teardownStages() {
    if (prismSectionCleanup) {
        prismSectionCleanup();
        prismSectionCleanup = null;
    }
    if (prismHandle) {
        prismHandle.destroy();
        prismHandle = null;
    }
    if (booksHandle) {
        booksHandle.destroy();
        booksHandle = null;
    }

    const prismSlot = document.querySelector('[data-ms-3d-slot="courses-prism"]');
    if (prismSlot) prismSlot.innerHTML = "";

    const booksSlot = document.querySelector('[data-ms-3d-slot="books-stage"]');
    if (booksSlot) booksSlot.innerHTML = "";

    const controlsHost = document.querySelector('[data-ms-3d-controls="books-stage"]');
    if (controlsHost) controlsHost.innerHTML = "";

    mounted = false;
}

function mountPrismSlot() {
    const prismSlot = document.querySelector('[data-ms-3d-slot="courses-prism"]');
    if (!prismSlot) return;

    prismSlot.innerHTML = "";
    prismHandle = mountCoursesPrismStage(prismSlot, {
        reducedMotion: prefersReducedMotion(),
        onUnavailable: () => {
            prismHandle = null;
        },
    });

    if (!prismHandle) return;

    const section = prismSlot.closest("section");
    if (!section) return;

    const onPointerMove = (ev) => {
        if (!prismHandle) return;
        const rect = section.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((ev.clientY - rect.top) / rect.height) * 2 - 1;
        prismHandle.setPointer(nx, ny);
    };

    const onPointerLeave = () => {
        prismHandle?.setPointer(0, 0);
    };

    section.addEventListener("pointermove", onPointerMove);
    section.addEventListener("pointerleave", onPointerLeave);
    prismSectionCleanup = () => {
        section.removeEventListener("pointermove", onPointerMove);
        section.removeEventListener("pointerleave", onPointerLeave);
    };
}

function mountBooksSlot() {
    const booksSlot = document.querySelector('[data-ms-3d-slot="books-stage"]');
    if (!booksSlot || !Array.isArray(BOOKS_ECOMMERCE_CATALOG) || BOOKS_ECOMMERCE_CATALOG.length === 0) {
        return;
    }

    booksSlot.innerHTML = "";
    const books = BOOKS_ECOMMERCE_CATALOG.slice(0, 7);
    let activeIndex = 0;
    let activePreset = "hero";

    booksHandle = mountBooksShowcaseStage(booksSlot, {
        initialBook: books[0],
        theme: "dark",
        autoRotate: false,
        reducedMotion: prefersReducedMotion(),
        preloadUrls: books.map((b) => b.coverUrl),
        onUnavailable: () => {
            booksHandle = null;
        },
    });

    const controlsHost = document.querySelector('[data-ms-3d-controls="books-stage"]');
    if (!controlsHost || !booksHandle) return;

    const renderControls = () => {
        const activeBook = books[activeIndex];
        controlsHost.innerHTML = "";

        const meta = document.createElement("div");
        meta.className = "ms-3d-meta";
        meta.innerHTML = "";
        const strong = document.createElement("strong");
        strong.textContent = activeBook.title;
        meta.appendChild(strong);
        meta.appendChild(
            document.createTextNode(
                ` · ${activeBook.author} · ${formatPhp(activeBook.pricePhp)}`
            )
        );
        controlsHost.appendChild(meta);

        const viewRow = document.createElement("div");
        viewRow.className = "ms-3d-ctrl-row";
        for (const preset of VIEW_PRESETS) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `ms-3d-pill${activePreset === preset.key ? " is-active" : ""}`;
            btn.textContent = preset.label;
            btn.addEventListener("click", () => {
                activePreset = preset.key;
                booksHandle?.setViewPreset(preset.key);
                renderControls();
            });
            viewRow.appendChild(btn);
        }
        controlsHost.appendChild(viewRow);

        const bookRow = document.createElement("div");
        bookRow.className = "ms-3d-ctrl-row";
        books.forEach((book, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `ms-3d-pill${idx === activeIndex ? " is-active" : ""}`;
            btn.textContent = book.index || String(idx + 1);
            btn.title = book.title;
            btn.setAttribute("aria-label", `Preview ${book.title} in 3D`);
            btn.addEventListener("click", () => {
                activeIndex = idx;
                activePreset = "hero";
                booksHandle?.setBook(book);
                booksHandle?.setViewPreset("hero");
                renderControls();
            });
            bookRow.appendChild(btn);
        });
        controlsHost.appendChild(bookRow);
    };

    renderControls();
}

function syncHybridStages() {
    if (isOdooEditorActive()) {
        if (mounted) {
            teardownStages();
        }
        return;
    }
    if (!mounted) {
        mountPrismSlot();
        mountBooksSlot();
        mounted = true;
    }
}

function initHybrid3D() {
    syncHybridStages();

    const observer = new MutationObserver(() => {
        syncHybridStages();
    });
    if (document.body) {
        observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }
    if (document.documentElement) {
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["class"],
        });
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHybrid3D, { once: true });
} else {
    initHybrid3D();
}
