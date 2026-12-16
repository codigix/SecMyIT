import { createDocumentController } from '../../common/http/documentController.js';
import { parseProformaInvoiceDto } from './proformaInvoice.dto.js';
import { proformaInvoiceService } from './proformaInvoice.service.js';

export const PROFORMA_ACTIONS = ['submit', 'send', 'cancel'];

export const proformaInvoiceController = createDocumentController(proformaInvoiceService, {
  parseDto: parseProformaInvoiceDto,
  actions: PROFORMA_ACTIONS,
});
