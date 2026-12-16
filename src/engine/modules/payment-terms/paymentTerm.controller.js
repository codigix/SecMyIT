import { sendSuccess } from '../../common/utils/response.js';
import { paymentTermService } from './paymentTerm.service.js';

export const paymentTermController = {
  list: async (_req, res) => sendSuccess(res, await paymentTermService.list()),
};
