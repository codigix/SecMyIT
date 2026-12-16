import { request } from './httpClient';

/** Reusable REST factory; feature APIs spread this and add custom endpoints. */
export const createCrudApi = (resource) => ({
  list: (params) => request(resource, { params }),
  get: (id) => request(`${resource}/${id}`),
  create: (body) => request(resource, { method: 'POST', body }),
  update: (id, body) => request(`${resource}/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`${resource}/${id}`, { method: 'DELETE' }),
});

/**
 * CRUD + workflow actions (PATCH /:id/<action>), e.g. submit, send, confirm, cancel.
 * Usage: api.submit(id) · api.cancel(id, { note })
 */
export const createDocumentApi = (resource, actions = []) => ({
  ...createCrudApi(resource),
  ...Object.fromEntries(
    actions.map((name) => [name, (id, body = {}) => request(`${resource}/${id}/${name}`, { method: 'PATCH', body })]),
  ),
});
