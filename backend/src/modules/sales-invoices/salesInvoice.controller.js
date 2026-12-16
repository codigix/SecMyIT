import { createDocumentController } from '../../common/http/documentController.js';
import { parseSalesInvoiceDto } from './salesInvoice.dto.js';
import { salesInvoiceService } from './salesInvoice.service.js';

export const SALES_INVOICE_ACTIONS = ['submit', 'send', 'cancel'];

export const salesInvoiceController = createDocumentController(salesInvoiceService, {
  parseDto: parseSalesInvoiceDto,
  actions: SALES_INVOICE_ACTIONS,
});
