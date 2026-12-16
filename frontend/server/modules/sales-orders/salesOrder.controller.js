import { createDocumentController } from '../../common/http/documentController.js';
import { parseSalesOrderDto } from './salesOrder.dto.js';
import { salesOrderService } from './salesOrder.service.js';

export const SALES_ORDER_ACTIONS = ['confirm', 'cancel'];

export const salesOrderController = createDocumentController(salesOrderService, {
  parseDto: parseSalesOrderDto,
  actions: SALES_ORDER_ACTIONS,
});
