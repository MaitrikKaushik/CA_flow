import { Router } from 'express';
import { AccountingController } from '../controllers/accounting.controller';
import { authenticate } from '../middleware/authenticate';
import { requireBusinessMember, authorizeRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createJournalEntrySchema } from '../validators/journal.validator';

const router = Router({ mergeParams: true });

router.use(authenticate, requireBusinessMember);

router.get('/accounts', AccountingController.getChartOfAccounts);
router.get('/journal-entries', AccountingController.listJournalEntries);
router.post(
  '/journal-entries',
  authorizeRole(['OWNER', 'ACCOUNTANT']),
  validate(createJournalEntrySchema),
  AccountingController.createJournalEntry
);
router.get('/reports/profit-loss', AccountingController.getProfitLoss);
router.get('/reports/balance-sheet', AccountingController.getBalanceSheet);
router.get('/reports/cash-flow', AccountingController.getCashFlow);

export default router;
