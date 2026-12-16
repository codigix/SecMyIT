/**
 * Tiny in-browser stand-in for Express's Router: same get/post/put/patch/delete/use API,
 * so route files stay as they were. Handlers receive (req, res, next).
 */
const compile = (pattern) => {
  const keys = [];
  const source = pattern
    .replace(/\/$/, '')
    .split('/')
    .map((part) => {
      if (part.startsWith(':')) {
        keys.push(part.slice(1));
        return '([^/]+)';
      }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return { keys, regex: new RegExp(`^${source}/?$`) };
};

export function Router() {
  const layers = [];
  const add = (method) => (path, ...handlers) => {
    layers.push({ method, ...compile(path), handlers });
    return router;
  };

  const router = {
    get: add('GET'),
    post: add('POST'),
    put: add('PUT'),
    patch: add('PATCH'),
    delete: add('DELETE'),
    /** Mount a child router under a path prefix. */
    use(prefix, child) {
      layers.push({ prefix: prefix.replace(/\/$/, ''), child });
      return router;
    },

    /** Resolves to true when a route handled the request. */
    async handle(req, res, path = req.path) {
      for (const layer of layers) {
        if (layer.child) {
          if (path === layer.prefix || path.startsWith(`${layer.prefix}/`)) {
            if (await layer.child.handle(req, res, path.slice(layer.prefix.length) || '/')) return true;
          }
          continue;
        }
        if (layer.method !== req.method) continue;
        const match = layer.regex.exec(path === '/' ? '' : path);
        if (!match) continue;
        req.params = Object.fromEntries(layer.keys.map((k, i) => [k, decodeURIComponent(match[i + 1])]));
        await runChain(layer.handlers, req, res);
        return true;
      }
      return false;
    },
  };
  return router;
}

/** Runs handlers in order; an error passed to next() is thrown to the caller. */
async function runChain(handlers, req, res) {
  for (const handler of handlers) {
    let advanced = false;
    let failure = null;
    await handler(req, res, (err) => {
      advanced = true;
      failure = err || null;
    });
    if (failure) throw failure;
    if (!advanced || res.sent) return;
  }
}
