import { Router } from 'express';
import { ReconciliationController } from '../controllers/reconciliation.controller';
import { authenticate } from '../middleware/authenticate';
import { requireBusinessMember, authorizeRole } from '../middleware/authorize';

const router = Router({ mergeParams: true });

router.use(authenticate, requireBusinessMember);

router.get('/bank', ReconciliationController.listBankTransactions);
router.post(
  '/bank/toggle-match',
  authorizeRole(['OWNER', 'ACCOUNTANT']),
  ReconciliationController.toggleBankMatch
);
router.get('/gst', ReconciliationController.getGstReconciliation);

export default router;
