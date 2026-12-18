import "./styles/mansmith.css";
import { mountApp, registerTemplates } from "./app/core/ui_runtime";
import { MansmithShowcaseApp } from "./app/components/00_layout/app_shell";

const rawHtmlTemplates = import.meta.glob("./app/components/**/*.html", {
    query: "?raw",
    import: "default",
    eager: true,
});

function extractTemplateEntries(rawFiles) {
    const entries = {};
    const nameRe = /<template\b[^>]*\bdata-template="([^"]+)"/;
    for (const html of Object.values(rawFiles)) {
        if (typeof html !== "string") continue;
        const match = html.match(nameRe);
        if (match && match[1]) {
            entries[match[1]] = html;
        }
    }
    return entries;
}

registerTemplates(extractTemplateEntries(rawHtmlTemplates));

const rootEl = document.getElementById("mansmith-root");
if (rootEl) {
    mountApp(MansmithShowcaseApp, rootEl);
}
