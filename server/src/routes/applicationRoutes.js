import { Router } from 'express';
import {
  checkDuplicates,
  create,
  exportCsv,
  getById,
  list,
  remove,
  update,
  updateStatus,
} from '../controllers/applicationController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  applicationIdParamSchema,
  createApplicationSchema,
  duplicateCheckQuerySchema,
  listApplicationsQuerySchema,
  updateApplicationSchema,
  updateStatusSchema,
} from '../validators/applicationValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', validate(listApplicationsQuerySchema, 'query'), list);
router.post('/', validate(createApplicationSchema), create);
router.get('/duplicates', validate(duplicateCheckQuerySchema, 'query'), checkDuplicates);
router.get('/export', exportCsv);
router.get('/:id', validate(applicationIdParamSchema, 'params'), getById);
router.patch('/:id/status', validate(applicationIdParamSchema, 'params'), validate(updateStatusSchema), updateStatus);
router.patch('/:id', validate(applicationIdParamSchema, 'params'), validate(updateApplicationSchema), update);
router.delete('/:id', validate(applicationIdParamSchema, 'params'), remove);

export default router;
