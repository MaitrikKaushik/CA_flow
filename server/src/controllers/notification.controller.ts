import { Response, NextFunction } from 'express';
import { Notification } from '../models/Notification';
import { AuditLog } from '../models/AuditLog';
import { sendSuccess } from '../utils/apiResponse';
import { BusinessRequest } from '../middleware/authorize';

export class NotificationController {
  static async list(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const notifications = await Notification.find({ businessId: req.businessId! }).sort({ createdAt: -1 });
      const unreadCount = notifications.filter((n) => !n.read).length;
      return sendSuccess({ res, data: { notifications, unreadCount } });
    } catch (error) {
      next(error);
    }
  }

  static async markRead(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, businessId: req.businessId! },
        { read: true },
        { new: true }
      );
      return sendSuccess({ res, data: notification });
    } catch (error) {
      next(error);
    }
  }

  static async markAllRead(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      await Notification.updateMany({ businessId: req.businessId! }, { read: true });
      return sendSuccess({ res, message: 'All notifications marked as read' });
    } catch (error) {
      next(error);
    }
  }

  static async listAuditTrail(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const filter: any = { businessId: req.businessId! };
      if (req.query.module && req.query.module !== 'ALL') {
        filter.module = req.query.module;
      }
      const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(100);
      return sendSuccess({ res, data: logs });
    } catch (error) {
      next(error);
    }
  }
}
