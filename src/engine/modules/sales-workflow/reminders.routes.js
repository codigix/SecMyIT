import { Router } from '../../common/http/router.js';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { reminderController } from './reminders.controller.js';

const router = Router();

router.get('/', asyncHandler(reminderController.list));

export default router;
