import { createDocumentRouter } from '../../common/http/documentRoutes.js';
import { PROFORMA_ACTIONS, proformaInvoiceController } from './proformaInvoice.controller.js';

export default createDocumentRouter(proformaInvoiceController, { actions: PROFORMA_ACTIONS });
