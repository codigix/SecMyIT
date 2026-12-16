import { Router } from 'express';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { paymentTermController } from './paymentTerm.controller.js';

const router = Router();

router.get('/', asyncHandler(paymentTermController.list));

export default router;
