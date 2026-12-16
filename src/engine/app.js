import { AppError, NotFoundError } from './common/errors/AppError.js';
import routes from './routes/index.js';

/**
 * The ERP engine runs in the browser: no server, no network API.
 * handleRequest() is called by services/api/httpClient.js with the same
 * method / path / query / body an HTTP request would carry, and answers
 * with the same { status, body } JSON shape.
 */
export async function handleRequest({ method = 'GET', path, query = {}, body }) {
  let status = 200;
  let payload = null;
  const res = {
    sent: false,
    status(code) {
      status = code;
      return res;
    },
    json(data) {
      payload = data;
      res.sent = true;
      return res;
    },
  };
  // Clone like a real request so services never share objects with the UI.
  const req = { method, path, query, body: body === undefined ? {} : structuredClone(body), params: {} };

  try {
    const handled = await routes.handle(req, res, path);
    if (!handled) throw new NotFoundError(`Route ${method} ${path}`);
  } catch (err) {
    if (err instanceof AppError) {
      return { status: err.statusCode, body: { success: false, message: err.message, errors: err.errors } };
    }
    console.error(err);
    return { status: 500, body: { success: false, message: err?.message || 'Unexpected error' } };
  }
  return { status, body: payload === null ? null : structuredClone(payload) };
}
