import { Response, NextFunction } from 'express';
import { BusinessService } from '../services/business.service';
import { sendSuccess } from '../utils/apiResponse';
import { AuthenticatedRequest } from '../middleware/authenticate';
import { BusinessRequest } from '../middleware/authorize';

export class BusinessController {
  static async listUserBusinesses(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const businesses = await BusinessService.listUserBusinesses(req.user!._id.toString());
      return sendSuccess({ res, data: businesses });
    } catch (error) {
      next(error);
    }
  }

  static async getBusinessDetails(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const business = await BusinessService.getBusinessDetails(req.businessId!);
      return sendSuccess({ res, data: business });
    } catch (error) {
      next(error);
    }
  }

  static async updateBusiness(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const business = await BusinessService.updateBusiness(
        req.businessId!,
        req.body,
        req.user?.name || 'Owner',
        req.membership?.role || 'OWNER'
      );
      return sendSuccess({
        res,
        message: 'Business profile updated successfully',
        data: business,
      });
    } catch (error) {
      next(error);
    }
  }
}
