import { sendSuccess } from '../../common/utils/response.js';
import { parseDashboardQuery } from './dashboard.dto.js';
import { dashboardService } from './dashboard.service.js';

export const dashboardController = {
  overview: async (req, res) => sendSuccess(res, await dashboardService.overview(parseDashboardQuery(req.query))),
};
