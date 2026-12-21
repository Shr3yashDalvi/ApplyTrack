import { Router } from 'express';
import { patchPassword, patchProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { passwordRateLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { changePasswordSchema, updateProfileSchema } from '../validators/authValidators.js';

const router = Router();

router.use(authenticate);
router.patch('/me', validate(updateProfileSchema), patchProfile);
router.patch('/me/password', passwordRateLimiter, validate(changePasswordSchema), patchPassword);

export default router;
