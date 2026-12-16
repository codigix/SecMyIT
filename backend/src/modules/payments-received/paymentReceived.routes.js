import { createDocumentRouter } from '../../common/http/documentRoutes.js';
import { PAYMENT_ACTIONS, paymentReceivedController } from './paymentReceived.controller.js';

export default createDocumentRouter(paymentReceivedController, { actions: PAYMENT_ACTIONS });
