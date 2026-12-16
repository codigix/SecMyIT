import { createDocumentApi } from './createCrudApi';

export const salesOrderApi = createDocumentApi('/sales-orders', ['confirm', 'cancel']);
