import { createDocumentController } from '../../common/http/documentController.js';
import { parsePaymentReceivedDto } from './paymentReceived.dto.js';
import { paymentReceivedService } from './paymentReceived.service.js';

export const PAYMENT_ACTIONS = ['confirm', 'cancel'];

export const paymentReceivedController = createDocumentController(paymentReceivedService, {
  parseDto: parsePaymentReceivedDto,
  actions: PAYMENT_ACTIONS,
});
