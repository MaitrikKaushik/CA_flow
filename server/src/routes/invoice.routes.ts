import { Router } from 'express';
import { InvoiceController } from '../controllers/invoice.controller';
import { authenticate } from '../middleware/authenticate';
import { requireBusinessMember, authorizeRole } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createInvoiceSchema, recordPaymentSchema } from '../validators/invoice.validator';

const router = Router({ mergeParams: true });

router.use(authenticate, requireBusinessMember);

router.get('/', InvoiceController.list);
router.post(
  '/',
  authorizeRole(['OWNER', 'ACCOUNTANT']),
  validate(createInvoiceSchema),
  InvoiceController.create
);
router.post(
  '/:id/payments',
  authorizeRole(['OWNER', 'ACCOUNTANT']),
  validate(recordPaymentSchema),
  InvoiceController.recordPayment
);

export default router;
