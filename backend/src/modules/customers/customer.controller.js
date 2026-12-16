import { sendSuccess } from '../../common/utils/response.js';
import { customerService } from './customer.service.js';

export const customerController = {
  list: async (_req, res) => sendSuccess(res, await customerService.list()),
  getById: async (req, res) => sendSuccess(res, await customerService.getById(req.params.id)),
};
