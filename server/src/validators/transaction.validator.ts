import { z } from 'zod';

export const createTransactionSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  reference: z.string().min(2, 'Reference required'),
  party: z.string().min(2, 'Party / Counterparty required'),
  description: z.string().min(2, 'Description required'),
  category: z.string().min(2, 'Category required'),
  type: z.enum(['INVOICE', 'BILL', 'PAYMENT', 'RECEIPT', 'EXPENSE', 'BANK']),
  amountPaise: z.number().int().positive('Amount must be positive integer in paise'),
  paymentMethod: z.string().optional().default('BANK_TRANSFER'),
});

export const updateTransactionSchema = createTransactionSchema.partial();
