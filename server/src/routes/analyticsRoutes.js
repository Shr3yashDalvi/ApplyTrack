import { Router } from 'express';
import {
  applicationTrends,
  overview,
  sourceDistribution,
  statusDistribution,
} from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/overview', overview);
router.get('/status-distribution', statusDistribution);
router.get('/application-trends', applicationTrends);
router.get('/source-distribution', sourceDistribution);

export default router;
