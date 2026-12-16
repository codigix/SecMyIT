import { sendSuccess } from '../../common/utils/response.js';
import { bankAccountService, parseOpeningBalanceDto } from './bankAccount.service.js';

export const bankAccountController = {
  list: async (_req, res) => sendSuccess(res, await bankAccountService.list()),
  getById: async (req, res) => sendSuccess(res, await bankAccountService.getById(req.params.id)),
  updateOpening: async (req, res) => sendSuccess(res, await bankAccountService.updateOpening(req.params.id, parseOpeningBalanceDto(req.body))),
};
