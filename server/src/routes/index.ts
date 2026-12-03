import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import authRoutes from './auth.routes';
import businessRoutes from './business.routes';
import dashboardRoutes from './dashboard.routes';
import transactionRoutes from './transaction.routes';
import invoiceRoutes from './invoice.routes';
import accountingRoutes from './accounting.routes';
import reconciliationRoutes from './reconciliation.routes';
import complianceRoutes from './compliance.routes';
import notificationRoutes from './notification.routes';
import { sendSuccess } from '../utils/apiResponse';

const router = Router();

// Health Check Endpoint
router.get('/health', (_req: Request, res: Response) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  return sendSuccess({
    res,
    statusCode: isDbConnected ? 200 : 503,
    data: {
      status: isDbConnected ? 'UP' : 'DEGRADED',
      database: isDbConnected ? 'CONNECTED' : 'DISCONNECTED',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      service: 'CAFlow Core Financial API Server',
      version: '1.0.0',
    },
  });
});

// Mount modular sub-routers
router.use('/auth', authRoutes);
router.use('/businesses', businessRoutes);
router.use('/businesses/:businessId/dashboard', dashboardRoutes);
router.use('/businesses/:businessId/transactions', transactionRoutes);
router.use('/businesses/:businessId/invoices', invoiceRoutes);
router.use('/businesses/:businessId/accounting', accountingRoutes);
router.use('/businesses/:businessId/reconciliation', reconciliationRoutes);
router.use('/businesses/:businessId/compliance', complianceRoutes);
router.use('/businesses/:businessId', notificationRoutes);

export default router;
