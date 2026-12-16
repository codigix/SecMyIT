import { sendSuccess } from '../../common/utils/response.js';
import { bankAccountService as s, parseBankAccountDto } from './bankAccount.service.js';

export const bankAccountController = {
  list: async (_req, res) => sendSuccess(res, await s.list()),
  getById: async (req, res) => sendSuccess(res, await s.getById(req.params.id)),
  create: async (req, res) => sendSuccess(res, await s.create(parseBankAccountDto(req.body)), { status: 201 }),
  update: async (req, res) => {
    const existing = await s.getRaw(req.params.id);
    sendSuccess(res, await s.update(req.params.id, parseBankAccountDto(req.body, { existing })));
  },
  remove: async (req, res) => sendSuccess(res, await s.remove(req.params.id)),
};
