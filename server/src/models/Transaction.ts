import mongoose, { Document, Schema, Types } from 'mongoose';

export type TransactionType = 'INVOICE' | 'BILL' | 'PAYMENT' | 'RECEIPT' | 'EXPENSE' | 'BANK';
export type TransactionStatus = 'POSTED' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'FLAGGED' | 'UNMATCHED';

export interface ITransaction extends Document {
  businessId: Types.ObjectId;
  transactionNumber: string;
  reference: string;
  date: string;
  party: string;
  description: string;
  category: string;
  type: TransactionType;
  amountPaise: number;
  status: TransactionStatus;
  paymentMethod: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    transactionNumber: { type: String, required: true },
    reference: { type: String, required: true },
    date: { type: String, required: true },
    party: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    type: {
      type: String,
      enum: ['INVOICE', 'BILL', 'PAYMENT', 'RECEIPT', 'EXPENSE', 'BANK'],
      required: true,
    },
    amountPaise: { type: Number, required: true, integer: true, min: 0 },
    status: {
      type: String,
      enum: ['POSTED', 'PAID', 'PARTIAL', 'OVERDUE', 'FLAGGED', 'UNMATCHED'],
      default: 'POSTED',
    },
    paymentMethod: { type: String, default: 'BANK_TRANSFER' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

transactionSchema.index({ businessId: 1, date: -1 });
transactionSchema.index({ businessId: 1, reference: 1 });
transactionSchema.index({ businessId: 1, status: 1 });

export const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);
