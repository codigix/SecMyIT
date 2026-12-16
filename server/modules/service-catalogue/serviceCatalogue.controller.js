import { sendSuccess } from '../../common/utils/response.js';
import { parseServiceDto } from './serviceCatalogue.dto.js';
import { serviceCatalogueService } from './serviceCatalogue.service.js';

export const serviceCatalogueController = {
  list: async (req, res) => sendSuccess(res, await serviceCatalogueService.list({ category: req.query.category })),
  getById: async (req, res) => sendSuccess(res, await serviceCatalogueService.getById(req.params.id)),
  create: async (req, res) => sendSuccess(res, await serviceCatalogueService.create(parseServiceDto(req.body)), { status: 201 }),
  update: async (req, res) => sendSuccess(res, await serviceCatalogueService.update(req.params.id, parseServiceDto(req.body))),
  remove: async (req, res) => sendSuccess(res, await serviceCatalogueService.remove(req.params.id)),
};
