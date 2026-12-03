import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const ADDON_STATIC_DIR = path.resolve(
  __dirname,
  'odoo19_addons/mansmith_3d_showcase/static',
);

const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.xml': 'application/xml',
};

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'odoo19-mansmith-static-bridge',
        configureServer(server) {
          server.middlewares.use('/mansmith_3d_showcase/static', (req, res, next) => {
            const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
            const candidate = path.resolve(ADDON_STATIC_DIR, `.${urlPath}`);
            if (
              !candidate.startsWith(ADDON_STATIC_DIR) ||
              !fs.existsSync(candidate) ||
              fs.statSync(candidate).isDirectory()
            ) {
              return next();
            }
            const ext = path.extname(candidate).toLowerCase();
            res.setHeader(
              'Content-Type',
              MIME_TYPES[ext] || 'application/octet-stream',
            );
            fs.createReadStream(candidate).pipe(res);
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const distAddonStatic = path.resolve(
            distDir,
            'mansmith_3d_showcase/static',
          );
          if (fs.existsSync(distDir) && fs.existsSync(ADDON_STATIC_DIR)) {
            fs.cpSync(ADDON_STATIC_DIR, distAddonStatic, {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@web/core/registry': path.resolve(
          __dirname,
          'preview/odoo_shims/registry.js',
        ),
        '@web/core/network/rpc': path.resolve(
          __dirname,
          'preview/odoo_shims/rpc.js',
        ),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
