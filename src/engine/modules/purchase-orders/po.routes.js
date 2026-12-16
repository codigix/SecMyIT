import { createDocumentRouter } from '../../common/http/documentRoutes.js';
import { PO_ACTIONS, purchaseOrderController } from './po.controller.js';

// PATCH /:id/submit · PATCH /:id/cancel  (plus the standard CRUD routes)
export default createDocumentRouter(purchaseOrderController, { actions: PO_ACTIONS });
