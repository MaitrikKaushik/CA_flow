import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IBankTransaction extends Document {
  businessId: Types.ObjectId;
  transactionDate: string;
  description: string;
  reference: string;
  amountPaise: number;
  source: 'BANK' | 'BOOK';
  status: 'MATCHED' | 'UNMATCHED';
  matchedTransactionId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const bankTransactionSchema = new Schema<IBankTransaction>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    transactionDate: { type: String, required: true },
    description: { type: String, required: true },
    reference: { type: String, required: true },
    amountPaise: { type: Number, required: true, integer: true },
    source: { type: String, enum: ['BANK', 'BOOK'], required: true },
    status: { type: String, enum: ['MATCHED', 'UNMATCHED'], default: 'UNMATCHED' },
    matchedTransactionId: { type: Schema.Types.ObjectId, ref: 'Transaction' },
  },
  { timestamps: true }
);

bankTransactionSchema.index({ businessId: 1, transactionDate: -1 });
bankTransactionSchema.index({ businessId: 1, status: 1 });

export const BankTransaction = mongoose.model<IBankTransaction>('BankTransaction', bankTransactionSchema);
