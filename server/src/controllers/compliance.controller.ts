import { Response, NextFunction } from 'express';
import { ComplianceCheck } from '../models/ComplianceCheck';
import { AuditLog } from '../models/AuditLog';
import { sendSuccess } from '../utils/apiResponse';
import { BusinessRequest } from '../middleware/authorize';
import { NotFoundError } from '../utils/errors';

export class ComplianceController {
  static async listExceptions(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const filter: any = { businessId: req.businessId! };
      if (req.query.severity && req.query.severity !== 'ALL') {
        filter.severity = req.query.severity;
      }
      const exceptions = await ComplianceCheck.find(filter).sort({ severity: 1, createdAt: -1 });
      return sendSuccess({ res, data: exceptions });
    } catch (error) {
      next(error);
    }
  }

  static async updateException(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const { status, evidenceNote } = req.body;
      const exception = await ComplianceCheck.findOne({
        _id: req.params.id,
        businessId: req.businessId!,
      });

      if (!exception) {
        throw new NotFoundError(`Exception not found: ${req.params.id}`);
      }

      exception.status = status;
      if (evidenceNote !== undefined) {
        exception.evidenceNote = evidenceNote;
      }
      if (status === 'RESOLVED') {
        exception.resolvedAt = new Date();
        exception.resolvedBy = req.user?._id as any;
      }

      await exception.save();

      await AuditLog.create({
        businessId: req.params.businessId,
        user: req.user?.name || 'Reviewer',
        role: req.membership?.role || 'REVIEWER',
        action: `Updated exception ${exception.code} status to ${status}`,
        module: 'AUDIT',
        relatedRecord: exception.code,
        details: evidenceNote ? `Evidence Note: "${evidenceNote}"` : `Status updated to ${status}`,
        timestamp: new Date().toISOString(),
      });

      return sendSuccess({
        res,
        message: `Exception marked as ${status}`,
        data: exception,
      });
    } catch (error) {
      next(error);
    }
  }
}
