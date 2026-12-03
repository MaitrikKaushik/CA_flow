import { Response, NextFunction } from 'express';
import { AccountingService } from '../services/accounting.service';
import { sendSuccess } from '../utils/apiResponse';
import { BusinessRequest } from '../middleware/authorize';

export class AccountingController {
  static async getChartOfAccounts(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const accounts = await AccountingService.getChartOfAccounts(req.businessId!);
      return sendSuccess({ res, data: accounts });
    } catch (error) {
      next(error);
    }
  }

  static async listJournalEntries(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const entries = await AccountingService.listJournalEntries(req.businessId!);
      return sendSuccess({ res, data: entries });
    } catch (error) {
      next(error);
    }
  }

  static async createJournalEntry(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const entry = await AccountingService.createJournalEntry(
        req.businessId!,
        req.body,
        req.user?.name
      );
      return sendSuccess({
        res,
        statusCode: 201,
        message: 'Balanced Journal Entry posted',
        data: entry,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getProfitLoss(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const report = await AccountingService.getProfitLossReport(req.businessId!);
      return sendSuccess({ res, data: report });
    } catch (error) {
      next(error);
    }
  }

  static async getBalanceSheet(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const report = await AccountingService.getBalanceSheetReport(req.businessId!);
      return sendSuccess({ res, data: report });
    } catch (error) {
      next(error);
    }
  }

  static async getCashFlow(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const report = await AccountingService.getCashFlowReport(req.businessId!);
      return sendSuccess({ res, data: report });
    } catch (error) {
      next(error);
    }
  }
}
