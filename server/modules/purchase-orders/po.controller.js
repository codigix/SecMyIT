import { createDocumentController } from '../../common/http/documentController.js';
import { parsePurchaseOrderDto } from './po.dto.js';
import { purchaseOrderService } from './po.service.js';

export const PO_ACTIONS = ['submit', 'cancel'];

export const purchaseOrderController = createDocumentController(purchaseOrderService, {
  parseDto: parsePurchaseOrderDto,
  actions: PO_ACTIONS,
});
