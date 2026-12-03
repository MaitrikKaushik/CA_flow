import { z } from 'zod';

export const createInvoiceSchema = z.object({
  invoiceNumber: z.string().min(2, 'Invoice number required'),
  customerName: z.string().min(2, 'Customer name required'),
  customerGstin: z.string().optional().default(''),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Issue date must be YYYY-MM-DD'),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD'),
  taxablePaise: z.number().int().positive('Taxable amount must be positive paise'),
  gstRate: z.number().default(0.18),
});

export const recordPaymentSchema = z.object({
  paymentAmountPaise: z.number().int().positive('Payment amount must be positive paise'),
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Payment date must be YYYY-MM-DD'),
  reference: z.string().default('RCPT-PAY'),
});
