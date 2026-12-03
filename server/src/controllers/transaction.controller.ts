import { Response, NextFunction } from 'express';
import { TransactionService } from '../services/transaction.service';
import { sendSuccess } from '../utils/apiResponse';
import { BusinessRequest } from '../middleware/authorize';

export class TransactionController {
  static async list(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const result = await TransactionService.listTransactions(req.businessId!, {
        search: req.query.search as string,
        type: req.query.type as string,
        status: req.query.status as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      });
      return sendSuccess({ res, data: result.items, meta: { total: result.total, page: result.page } });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const txn = await TransactionService.createTransaction(
        req.businessId!,
        req.body,
        req.user?._id.toString(),
        req.user?.name,
        req.membership?.role
      );
      return sendSuccess({
        res,
        statusCode: 201,
        message: 'Transaction recorded successfully',
        data: txn,
      });
    } catch (error) {
      next(error);
    }
  }

  static async importCsv(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const rows = req.body.rows || [];
      const result = await TransactionService.importCsvTransactions(
        req.businessId!,
        rows,
        req.user?._id.toString(),
        req.user?.name
      );
      return sendSuccess({
        res,
        statusCode: 200,
        message: `Imported ${result.importedCount} transactions`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
