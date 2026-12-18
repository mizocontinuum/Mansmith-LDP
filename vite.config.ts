import { defineConfig, type Plugin } from "vite";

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
    build: {
        outDir: "dist",
        emptyOutDir: true,
    },
});
