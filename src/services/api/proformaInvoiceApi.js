import { createDocumentApi } from './createCrudApi';

export const proformaInvoiceApi = createDocumentApi('/proforma-invoices', ['submit', 'send', 'cancel']);
