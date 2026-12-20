import { Router } from 'express';
import { create, getById, list, remove, update } from '../controllers/interviewController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createInterviewSchema,
  interviewIdParamSchema,
  listInterviewsQuerySchema,
  updateInterviewSchema,
} from '../validators/interviewValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', validate(listInterviewsQuerySchema, 'query'), list);
router.post('/', validate(createInterviewSchema), create);
router.get('/:id', validate(interviewIdParamSchema, 'params'), getById);
router.patch('/:id', validate(interviewIdParamSchema, 'params'), validate(updateInterviewSchema), update);
router.delete('/:id', validate(interviewIdParamSchema, 'params'), remove);

export default router;
