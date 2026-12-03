import { Router } from 'express';
import { TransactionController } from '../controllers/transaction.controller';
import { authenticate } from '../middleware/authenticate';
import { requireBusinessMember, authorizeRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createTransactionSchema } from '../validators/transaction.validator';

const router = Router({ mergeParams: true });

router.use(authenticate, requireBusinessMember);

router.get('/', TransactionController.list);
router.post(
  '/',
  authorizeRole(['OWNER', 'ACCOUNTANT']),
  validate(createTransactionSchema),
  TransactionController.create
);
router.post(
  '/import',
  authorizeRole(['OWNER', 'ACCOUNTANT']),
  TransactionController.importCsv
);

export default router;
