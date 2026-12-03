import { Response, NextFunction } from 'express';
import { ReconciliationService } from '../services/reconciliation.service';
import { sendSuccess } from '../utils/apiResponse';
import { BusinessRequest } from '../middleware/authorize';

export class ReconciliationController {
  static async listBankTransactions(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const result = await ReconciliationService.listBankTransactions(req.businessId!);
      return sendSuccess({ res, data: result });
    } catch (error) {
      next(error);
    }
  }

  static async toggleBankMatch(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const item = await ReconciliationService.toggleBankMatch(
        req.businessId!,
        req.body.itemId,
        req.user?.name
      );
      return sendSuccess({
        res,
        message: `Bank statement item marked as ${item.status}`,
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getGstReconciliation(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const result = await ReconciliationService.getGstReconciliation(req.businessId!);
      return sendSuccess({ res, data: result });
    } catch (error) {
      next(error);
    }
  }
}
