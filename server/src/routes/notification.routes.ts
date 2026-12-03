import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticate } from '../middleware/authenticate';
import { requireBusinessMember } from '../middleware/authorize';

const router = Router({ mergeParams: true });

router.use(authenticate, requireBusinessMember);

router.get('/notifications', NotificationController.list);
router.patch('/notifications/:id/read', NotificationController.markRead);
router.post('/notifications/read-all', NotificationController.markAllRead);
router.get('/audit-trail', NotificationController.listAuditTrail);

export default router;
