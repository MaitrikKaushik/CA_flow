import { Router } from 'express';
import { BusinessController } from '../controllers/business.controller';
import { authenticate } from '../middleware/authenticate';
import { requireBusinessMember, authorizeRole } from '../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/', BusinessController.listUserBusinesses);
router.get('/:businessId', requireBusinessMember, BusinessController.getBusinessDetails);
router.patch(
  '/:businessId',
  requireBusinessMember,
  authorizeRole(['OWNER']),
  BusinessController.updateBusiness
);

export default router;
