import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAuditLog extends Document {
  businessId: Types.ObjectId;
  userId?: Types.ObjectId;
  user: string;
  role: string;
  action: string;
  module: 'ACCOUNTING' | 'AUDIT' | 'ADVISORY' | 'SYSTEM';
  relatedRecord: string;
  details: string;
  timestamp: string;
  createdAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    user: { type: String, required: true },
    role: { type: String, required: true },
    action: { type: String, required: true },
    module: {
      type: String,
      enum: ['ACCOUNTING', 'AUDIT', 'ADVISORY', 'SYSTEM'],
      default: 'SYSTEM',
    },
    relatedRecord: { type: String, default: '' },
    details: { type: String, required: true },
    timestamp: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ businessId: 1, createdAt: -1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema);
