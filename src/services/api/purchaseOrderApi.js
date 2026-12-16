import { createDocumentApi } from './createCrudApi';

export const purchaseOrderApi = createDocumentApi('/purchase-orders', ['submit', 'cancel']);
