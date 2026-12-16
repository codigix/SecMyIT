import { Router } from '../../common/http/router.js';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { customerController } from './customer.controller.js';

const router = Router();

router.get('/', asyncHandler(customerController.list));
router.post('/', asyncHandler(customerController.create));
router.get('/:id', asyncHandler(customerController.getById));
router.put('/:id', asyncHandler(customerController.update));
router.delete('/:id', asyncHandler(customerController.remove));

export default router;
