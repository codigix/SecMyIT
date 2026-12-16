import { Router } from 'express';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { bankAccountController } from './bankAccount.controller.js';

const router = Router();

router.get('/', asyncHandler(bankAccountController.list));

export default router;
