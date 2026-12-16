import { Router } from '../../common/http/router.js';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { bankAccountController as c } from './bankAccount.controller.js';

const router = Router();

router.get('/', asyncHandler(c.list));
router.post('/', asyncHandler(c.create));
router.get('/:id', asyncHandler(c.getById));
// Account details + opening balance; the current balance is derived from receipts and vendor payments.
router.put('/:id', asyncHandler(c.update));
router.delete('/:id', asyncHandler(c.remove));

export default router;
