import { Router } from '../../common/http/router.js';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { paymentTermController } from './paymentTerm.controller.js';

const router = Router();

router.get('/', asyncHandler(paymentTermController.list));

export default router;
