import { createDocumentApi } from './createCrudApi';

export const salesInvoiceApi = createDocumentApi('/sales-invoices', ['submit', 'send', 'cancel']);
