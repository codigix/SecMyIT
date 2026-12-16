import { Router } from 'express';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { bankAccountController } from './bankAccount.controller.js';

const router = Router();

router.get('/', asyncHandler(bankAccountController.list));
router.get('/:id', asyncHandler(bankAccountController.getById));
// Opening balance + "as on" date; the current balance is derived from receipts and vendor payments.
router.put('/:id', asyncHandler(bankAccountController.updateOpening));

export default router;
