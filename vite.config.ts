import { defineConfig, type Plugin } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function disableClientWebSocketPlugin(): Plugin {
    return {
        name: "disable-client-websocket",
        apply: "serve",
        transform(code, id) {
            if (id.replace(/\\/g, "/").endsWith("/vite/dist/client/client.mjs")) {
                return {
                    code: code.replace(
                        "transport.connect(createHMRHandler(handleMessage));",
                        "void 0;"
                    ),
                    map: null,
                };
            }
            return null;
        },
    };
}

export default defineConfig({
    plugins: [disableClientWebSocketPlugin()],
    server: {
        host: "0.0.0.0",
        port: 3000,
        allowedHosts: true,
        hmr: false,
        ws: false,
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
