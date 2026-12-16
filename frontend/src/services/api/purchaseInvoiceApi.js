import { createCrudApi } from './createCrudApi';
import { request } from './httpClient';

const RESOURCE = '/purchase-invoices';

/** Vendor bills + the payments made against them. */
export const purchaseInvoiceApi = {
  ...createCrudApi(RESOURCE),
  addPayment: (id, body) => request(`${RESOURCE}/${id}/payments`, { method: 'POST', body }),
  removePayment: (id, paymentId) => request(`${RESOURCE}/${id}/payments/${paymentId}`, { method: 'DELETE' }),
};
