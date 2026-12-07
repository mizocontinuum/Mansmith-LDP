import { App, whenReady } from "@odoo/owl";
import "./owl_app/scss/mansmith_v2.scss";
import { MansmithShowcaseApp } from "./owl_app/components/showcase_app/showcase_app.js";

const xmlTemplates = import.meta.glob("./owl_app/components/**/*.xml", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;

async function bootstrap(): Promise<void> {
    await whenReady();
    const target = document.getElementById("mansmith-root");
    if (!target) {
        return;
    }

    const app = new App(MansmithShowcaseApp, {
        name: "Mansmith Executive 3D Showcase",
        dev: false,
    });

    for (const xmlSource of Object.values(xmlTemplates)) {
        app.addTemplates(xmlSource);
    }

    await app.mount(target);
}

bootstrap().catch((err) => {
    console.error("Failed to mount Mansmith Showcase:", err);
});
