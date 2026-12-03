import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/authenticate';
import { requireBusinessMember } from '../middleware/authorize';

const router = Router({ mergeParams: true });

router.use(authenticate, requireBusinessMember);

router.get('/summary', DashboardController.getSummary);
router.get('/performance', DashboardController.getPerformance);
router.get('/alerts', DashboardController.getAlerts);

export default router;
