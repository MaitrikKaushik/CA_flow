import { Response, NextFunction } from 'express';
import { InvoiceService } from '../services/invoice.service';
import { sendSuccess } from '../utils/apiResponse';
import { BusinessRequest } from '../middleware/authorize';

export class InvoiceController {
  static async list(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const invoices = await InvoiceService.listInvoices(req.businessId!, {
        status: req.query.status as string,
        search: req.query.search as string,
      });
      return sendSuccess({ res, data: invoices });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const invoice = await InvoiceService.createInvoice(
        req.businessId!,
        req.body,
        req.user?.name
      );
      return sendSuccess({
        res,
        statusCode: 201,
        message: 'Sales invoice created successfully',
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  static async recordPayment(req: BusinessRequest, res: Response, next: NextFunction) {
    try {
      const invoiceId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const invoice = await InvoiceService.recordPayment(
        req.businessId!,
        invoiceId,
        req.body,
        req.user?.name
      );
      return sendSuccess({
        res,
        message: 'Payment recorded against invoice',
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }
}
