import { defineConfig } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    server: {
        host: "0.0.0.0",
        port: 3000,
        allowedHosts: true,
    },
    resolve: {
        alias: {
            "@web/core/registry": path.resolve(__dirname, "src/shims/web_registry.ts"),
            "@web/core/network/rpc": path.resolve(__dirname, "src/shims/web_rpc.ts"),
        },
    },
    css: {
        preprocessorOptions: {
            scss: {
                silenceDeprecations: ["import", "global-builtin", "color-functions"],
            },
        },
    },
    build: {
        outDir: "dist",
        emptyOutDir: true,
    },
});
