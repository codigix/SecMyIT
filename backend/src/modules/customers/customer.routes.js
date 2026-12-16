import { Router } from 'express';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { customerController } from './customer.controller.js';

const router = Router();

router.get('/', asyncHandler(customerController.list));
router.get('/:id', asyncHandler(customerController.getById));

export default router;
