import { createDocumentRouter } from '../../common/http/documentRoutes.js';
import { SALES_INVOICE_ACTIONS, salesInvoiceController } from './salesInvoice.controller.js';

export default createDocumentRouter(salesInvoiceController, { actions: SALES_INVOICE_ACTIONS });
