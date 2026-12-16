import { sendSuccess } from '../../common/utils/response.js';
import { parseBillPaymentDto, parsePurchaseInvoiceDto } from './purchaseInvoice.dto.js';
import { purchaseInvoiceService as s } from './purchaseInvoice.service.js';

export const purchaseInvoiceController = {
  list: async (req, res) => sendSuccess(res, await s.list({ search: req.query.search, status: req.query.status })),
  getById: async (req, res) => sendSuccess(res, await s.getById(req.params.id)),
  create: async (req, res) => sendSuccess(res, await s.create(parsePurchaseInvoiceDto(req.body)), { status: 201 }),
  update: async (req, res) => sendSuccess(res, await s.update(req.params.id, parsePurchaseInvoiceDto(req.body))),
  remove: async (req, res) => sendSuccess(res, await s.remove(req.params.id)),
  addPayment: async (req, res) => sendSuccess(res, await s.addPayment(req.params.id, parseBillPaymentDto(req.body)), { status: 201 }),
  removePayment: async (req, res) => sendSuccess(res, await s.removePayment(req.params.id, req.params.paymentId)),
};
