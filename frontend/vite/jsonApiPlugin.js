import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { normalizePath } from 'vite';

const here = path.dirname(fileURLToPath(import.meta.url));
const backendSrc = path.resolve(here, '../../backend/src');
const backendApp = path.join(backendSrc, 'app.js');
const inBackend = (file) => Boolean(file) && normalizePath(file).startsWith(normalizePath(backendSrc));

/** Forwards /api requests to the Express app returned by getApp(); everything else goes to Vite. */
const mount = (middlewares, getApp) =>
  middlewares.use(async (req, res, next) => {
    if (!req.url.startsWith('/api')) return next();
    try {
      (await getApp())(req, res, next);
    } catch (err) {
      next(err);
    }
    return undefined;
  });

/**
 * Serves the JSON-file API (backend/src) inside the Vite server, on the same port as the UI.
 * No separate backend process is needed: `npm run dev` in frontend/ is enough.
 * Data is still read from / written to backend/src/database/data/*.json.
 *
 * Dev: backend code is loaded through Vite's module graph, so edits under backend/src
 * take effect on the next request without restarting. Preview: plain Node import.
 */
export default function jsonApiPlugin() {
  return {
    name: 'json-api',

    configureServer(server) {
      server.watcher.add(backendSrc);
      let module;
      let app;
      const getApp = async () => {
        const loaded = await server.ssrLoadModule(backendApp);
        if (loaded !== module) {
          module = loaded;
          app = loaded.createApp();
        }
        return app;
      };
      // Data files change on every save; they are read at request time, so never reload code for them.
      server.watcher.on('change', (file) => {
        if (!inBackend(file) || !file.endsWith('.js')) return;
        // Invalidate every backend module so importers (routes → services → …) pick up the change too.
        for (const mod of server.moduleGraph.idToModuleMap.values()) {
          if (inBackend(mod.file)) server.moduleGraph.invalidateModule(mod);
        }
        module = null;
      });
      mount(server.middlewares, getApp);
    },

    configurePreviewServer(server) {
      let app;
      mount(server.middlewares, async () => {
        app ||= (await import(pathToFileURL(backendApp).href)).createApp();
        return app;
      });
    },
  };
}
