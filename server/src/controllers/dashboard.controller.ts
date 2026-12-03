import { Response, NextFunction } from 'express';
import { DashboardService } from '../services/dashboard.service';
import { sendSuccess } from '../utils/apiResponse';
import { BusinessRequest } from '../middleware/authorize';

export class DashboardController {
  static async getSummary(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const summary = await DashboardService.getSummary(req.businessId!);
      return sendSuccess({ res, data: summary });
    } catch (error) {
      next(error);
    }
  }

  static async getPerformance(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const performance = await DashboardService.getPerformance(req.businessId!);
      return sendSuccess({ res, data: performance });
    } catch (error) {
      next(error);
    }
  }

  static async getAlerts(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const alerts = await DashboardService.getAlerts(req.businessId!);
      return sendSuccess({ res, data: alerts });
    } catch (error) {
      next(error);
    }
  }
}
