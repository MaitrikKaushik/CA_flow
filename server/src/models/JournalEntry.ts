import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IJournalLine {
  accountCode: string;
  accountName: string;
  debitPaise: number;
  creditPaise: number;
}

export interface IJournalEntry extends Document {
  businessId: Types.ObjectId;
  entryNumber: string;
  date: string;
  description: string;
  reference: string;
  lines: IJournalLine[];
  totalDebitPaise: number;
  totalCreditPaise: number;
  status: 'DRAFT' | 'POSTED';
  createdAt: Date;
  updatedAt: Date;
}

const journalLineSchema = new Schema<IJournalLine>(
  {
    accountCode: { type: String, required: true },
    accountName: { type: String, required: true },
    debitPaise: { type: Number, required: true, integer: true, min: 0 },
    creditPaise: { type: Number, required: true, integer: true, min: 0 },
  },
  { _id: false }
);

const journalEntrySchema = new Schema<IJournalEntry>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    entryNumber: { type: String, required: true },
    date: { type: String, required: true },
    description: { type: String, required: true },
    reference: { type: String, required: true },
    lines: { type: [journalLineSchema], required: true },
    totalDebitPaise: { type: Number, required: true, integer: true, min: 0 },
    totalCreditPaise: { type: Number, required: true, integer: true, min: 0 },
    status: { type: String, enum: ['DRAFT', 'POSTED'], default: 'POSTED' },
  },
  { timestamps: true }
);

journalEntrySchema.pre('validate', function (next) {
  let totalDebit = 0;
  let totalCredit = 0;
  for (const line of this.lines) {
    totalDebit += line.debitPaise;
    totalCredit += line.creditPaise;
  }
  this.totalDebitPaise = totalDebit;
  this.totalCreditPaise = totalCredit;

  if (totalDebit !== totalCredit) {
    return next(new Error(`Unbalanced Journal Entry: Debits (₹${totalDebit / 100}) must equal Credits (₹${totalCredit / 100})`));
  }
  next();
});

journalEntrySchema.index({ businessId: 1, date: -1 });

export const JournalEntry = mongoose.model<IJournalEntry>('JournalEntry', journalEntrySchema);
