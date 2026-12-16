import { parseListQuery } from '../utils/listQuery.js';
import { sendSuccess } from '../utils/response.js';

/**
 * Standard controller for a workflow document (PO, SO, PI, receipt, invoice).
 * service must expose list, getById, create, update, remove and every named action.
 * Actions receive (id, body) and return the updated document.
 */
export function createDocumentController(service, { parseDto, actions = [] }) {
  const controller = {
    async list(req, res) {
      const { items, meta, summary } = await service.list(parseListQuery(req.query));
      sendSuccess(res, items, { meta: { ...meta, summary } });
    },
    getById: async (req, res) => sendSuccess(res, await service.getById(req.params.id)),
    create: async (req, res) => sendSuccess(res, await service.create(parseDto(req.body)), { status: 201 }),
    update: async (req, res) => sendSuccess(res, await service.update(req.params.id, parseDto(req.body))),
    async remove(req, res) {
      await service.remove(req.params.id);
      sendSuccess(res, { id: req.params.id });
    },
  };
  actions.forEach((name) => {
    controller[name] = async (req, res) => sendSuccess(res, await service[name](req.params.id, req.body || {}));
  });
  return controller;
}
