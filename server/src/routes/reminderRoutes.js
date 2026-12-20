import { Router } from 'express';
import { create, list, remove, update } from '../controllers/reminderController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createReminderSchema,
  listRemindersQuerySchema,
  reminderIdParamSchema,
  updateReminderSchema,
} from '../validators/reminderValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', validate(listRemindersQuerySchema, 'query'), list);
router.post('/', validate(createReminderSchema), create);
router.patch('/:id', validate(reminderIdParamSchema, 'params'), validate(updateReminderSchema), update);
router.delete('/:id', validate(reminderIdParamSchema, 'params'), remove);

export default router;
