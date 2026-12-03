import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IInvoice extends Document {
  businessId: Types.ObjectId;
  invoiceNumber: string;
  customerName: string;
  customerGstin: string;
  issueDate: string;
  dueDate: string;
  taxablePaise: number;
  gstPaise: number;
  totalPaise: number;
  amountPaidPaise: number;
  balanceDuePaise: number;
  status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE';
  daysOverdue: number;
  createdAt: Date;
  updatedAt: Date;
}

const invoiceSchema = new Schema<IInvoice>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    invoiceNumber: { type: String, required: true },
    customerName: { type: String, required: true, trim: true },
    customerGstin: { type: String, default: '', uppercase: true, trim: true },
    issueDate: { type: String, required: true },
    dueDate: { type: String, required: true },
    taxablePaise: { type: Number, required: true, integer: true, min: 0 },
    gstPaise: { type: Number, required: true, integer: true, min: 0 },
    totalPaise: { type: Number, required: true, integer: true, min: 0 },
    amountPaidPaise: { type: Number, default: 0, integer: true, min: 0 },
    balanceDuePaise: { type: Number, required: true, integer: true, min: 0 },
    status: {
      type: String,
      enum: ['UNPAID', 'PARTIAL', 'PAID', 'OVERDUE'],
      default: 'UNPAID',
    },
    daysOverdue: { type: Number, default: 0 },
  },
  { timestamps: true }
);

invoiceSchema.index({ businessId: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ businessId: 1, status: 1 });

export const Invoice = mongoose.model<IInvoice>('Invoice', invoiceSchema);
