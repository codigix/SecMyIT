import { createDocumentRouter } from '../../common/http/documentRoutes.js';
import { SALES_ORDER_ACTIONS, salesOrderController } from './salesOrder.controller.js';

export default createDocumentRouter(salesOrderController, { actions: SALES_ORDER_ACTIONS });
