import { sendSuccess } from '../../common/utils/response.js';
import { parseCustomerDto } from './customer.dto.js';
import { customerService } from './customer.service.js';

export const customerController = {
  list: async (_req, res) => sendSuccess(res, await customerService.list()),
  getById: async (req, res) => sendSuccess(res, await customerService.getById(req.params.id)),
  create: async (req, res) => sendSuccess(res, await customerService.create(parseCustomerDto(req.body)), { status: 201 }),
  update: async (req, res) => sendSuccess(res, await customerService.update(req.params.id, parseCustomerDto(req.body))),
  remove: async (req, res) => sendSuccess(res, await customerService.remove(req.params.id)),
};
