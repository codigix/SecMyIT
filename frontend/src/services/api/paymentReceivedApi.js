import { createDocumentApi } from './createCrudApi';

export const paymentReceivedApi = createDocumentApi('/payments-received', ['confirm', 'cancel']);
