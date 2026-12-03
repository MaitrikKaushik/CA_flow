import { z } from 'zod';

export const createJournalEntrySchema = z.object({
  entryNumber: z.string().min(2),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  description: z.string().min(2),
  reference: z.string().default(''),
  lines: z
    .array(
      z.object({
        accountCode: z.string().min(1),
        accountName: z.string().min(1),
        debitPaise: z.number().int().min(0),
        creditPaise: z.number().int().min(0),
      })
    )
    .min(2, 'Journal entries must have at least two lines')
    .refine(
      (lines) => {
        const debits = lines.reduce((sum, l) => sum + l.debitPaise, 0);
        const credits = lines.reduce((sum, l) => sum + l.creditPaise, 0);
        return debits === credits;
      },
      { message: 'Total Debits must mathematically equal Total Credits' }
    ),
});
