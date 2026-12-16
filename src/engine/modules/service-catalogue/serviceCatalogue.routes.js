import { Router } from '../../common/http/router.js';
import { asyncHandler } from '../../common/utils/asyncHandler.js';
import { serviceCatalogueController as c } from './serviceCatalogue.controller.js';

const router = Router();

router.get('/', asyncHandler(c.list));
router.post('/', asyncHandler(c.create));
router.get('/:id', asyncHandler(c.getById));
router.put('/:id', asyncHandler(c.update));
router.delete('/:id', asyncHandler(c.remove));

export default router;
