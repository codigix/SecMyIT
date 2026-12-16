/**
 * No server and no network API: every "request" is answered inside the browser
 * by the ERP engine (src/engine), which keeps the JSON data in browser storage.
 * Same { data, meta } result and ApiError as before, so pages did not change.
 */
export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors || null;
  }
}

/** Query values arrive as strings, exactly like a URL query string. */
const toQuery = (params = {}) =>
  Object.fromEntries(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => [k, String(v)]),
  );

let engine;
const loadEngine = () => (engine ||= import('../../engine/app.js'));

/** Returns { data, meta }. */
export async function request(path, { method = 'GET', body, params } = {}) {
  let result;
  try {
    const { handleRequest } = await loadEngine();
    result = await handleRequest({
      method,
      path,
      query: toQuery(params),
      body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)),
    });
  } catch (err) {
    throw new ApiError(err?.message || 'Could not load the ERP data', 0);
  }

  const json = result.body || {};
  if (result.status >= 400 || json.success === false) {
    throw new ApiError(json.message || `Request failed (${result.status})`, result.status, json.errors);
  }
  return { data: json.data, meta: json.meta };
}
