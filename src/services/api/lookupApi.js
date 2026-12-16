import { createCrudApi } from './createCrudApi';

export const customerApi = createCrudApi('/customers');
export const paymentTermApi = createCrudApi('/payment-terms');
export const bankAccountApi = createCrudApi('/bank-accounts');
export const serviceCatalogueApi = createCrudApi('/services');
