import { sendSuccess } from '../../common/utils/response.js';
import { bankAccountService } from './bankAccount.service.js';

export const bankAccountController = {
  list: async (_req, res) => sendSuccess(res, await bankAccountService.list()),
};
