import { Router } from '../http/router.js';
import { asyncHandler as h } from '../utils/asyncHandler.js';

/**
 * GET / · POST / · GET /:id · PUT /:id · PATCH /:id/<action> · DELETE /:id
 * `extra(router)` registers custom routes before '/:id' so they are not shadowed.
 */
export function createDocumentRouter(controller, { actions = [], extra } = {}) {
  const router = Router();
  router.get('/', h(controller.list));
  extra?.(router);
  router.post('/', h(controller.create));
  router.get('/:id', h(controller.getById));
  router.put('/:id', h(controller.update));
  actions.forEach((name) => router.patch(`/:id/${name}`, h(controller[name])));
  router.delete('/:id', h(controller.remove));
  return router;
}
