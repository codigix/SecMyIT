import { Router } from '../../common/http/router.js';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { dashboardController } from './dashboard.controller.js';

const router = Router();

router.get('/', asyncHandler(dashboardController.overview));

export default router;
