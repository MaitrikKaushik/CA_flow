import { Router } from 'express';
import { ComplianceController } from '../controllers/compliance.controller';
import { authenticate } from '../middleware/authenticate';
import { requireBusinessMember, authorizeRole } from '../middleware/authorize';

const router = Router({ mergeParams: true });

router.use(authenticate, requireBusinessMember);

router.get('/exceptions', ComplianceController.listExceptions);
router.patch(
  '/exceptions/:id',
  authorizeRole(['OWNER', 'REVIEWER']),
  ComplianceController.updateException
);

export default router;
